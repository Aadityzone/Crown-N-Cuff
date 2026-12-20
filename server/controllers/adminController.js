const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const AuditLog = require('../models/AuditLog');
const { recordAuditLog } = require('../utils/auditLogger');
const {
  createNotification,
} = require('./notificationController');

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    // 1. Core counters
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const pendingOrders = await Order.countDocuments({ orderStatus: 'pending' });
    const lowStockProducts = await Product.countDocuments({ stock: { $lt: 5 } });

    // Total Revenue
    const revenueData = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, totalSales: { $sum: '$total' } } }
    ]);
    const totalSales = revenueData[0] ? revenueData[0].totalSales : 0;

    // 2. Sales by Category
    const categorySales = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      { $unwind: '$productInfo' },
      {
        $group: {
          _id: '$productInfo.category',
          revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
          unitsSold: { $sum: '$items.quantity' }
        }
      }
    ]);

    // 3. Sales Over Time (Last 30 Days)
    const salesOverTime = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$total' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // 4. Best Selling Products
    const bestSellers = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          image: { $first: '$items.image' },
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      totalSales,
      totalOrders,
      totalCustomers,
      totalProducts,
      pendingOrders,
      lowStockProducts,
      categorySales,
      salesOverTime,
      bestSellers
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || (hasPagination ? 25 : 500), 1), 500);
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find({})
        .populate('user', 'name email phone')
        .populate('shipment')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      hasPagination ? Order.countDocuments({}) : Promise.resolve(null)
    ]);

    if (hasPagination) {
      return res.json({
        orders,
        page,
        pages: Math.ceil(total / limit),
        total
      });
    }

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/admin/orders/:id
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  const { orderStatus } = req.body;

  const allowedStatuses = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'out_for_delivery',
    'delivered',
    'cancelled',
  ];

  try {
    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        message: 'Invalid order status.',
      });
    }

    const order = await Order.findById(
      req.params.id
    );

    if (!order) {
      return res.status(404).json({
        message: 'Order not found',
      });
    }

    const oldStatus = order.orderStatus;

    // Don't create a notification if nothing actually changed.
    if (oldStatus === orderStatus) {
      return res.status(200).json(order);
    }

    order.orderStatus = orderStatus;

    if (orderStatus === 'delivered') {
      order.paymentStatus = 'paid';
    }

    const updatedOrder = await order.save();

    await recordAuditLog({
      req,
      action: 'order_status_updated',
      targetType: 'Order',
      targetId: updatedOrder._id,
      details: { from: oldStatus, to: orderStatus }
    });

    const orderNumber = updatedOrder._id
      .toString()
      .slice(-8)
      .toUpperCase();

    const statusMessages = {
      confirmed: {
        title: 'Order Confirmed',
        message: `Your order #${orderNumber} has been confirmed.`,
      },

      processing: {
        title: 'Order Processing',
        message: `Your order #${orderNumber} is now being prepared.`,
      },

      shipped: {
        title: 'Order Shipped',
        message: `Your order #${orderNumber} has been shipped.`,
      },

      out_for_delivery: {
        title: 'Out for Delivery',
        message: `Your order #${orderNumber} is out for delivery.`,
      },

      delivered: {
        title: 'Order Delivered',
        message: `Your order #${orderNumber} has been delivered. Enjoy your purchase!`,
      },

      cancelled: {
        title: 'Order Cancelled',
        message: `Your order #${orderNumber} has been cancelled.`,
      },

      pending: {
        title: 'Order Status Updated',
        message: `Your order #${orderNumber} is pending.`,
      },
    };

    const notification =
      statusMessages[orderStatus];

    if (notification && updatedOrder.user) {
      await createNotification({
        userId: updatedOrder.user,
        type:
          orderStatus === 'delivered'
            ? 'order_delivered'
            : 'general',
        title: notification.title,
        message: notification.message,
        orderId: updatedOrder._id,
      });
    }

    res.status(200).json(updatedOrder);
  } catch (error) {
    console.error(
      'Update order status error:',
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};
// @desc    Get all customers
// @route   GET /api/admin/customers
// @access  Private/Admin
const getAllCustomers = async (req, res) => {
  try {
    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || (hasPagination ? 25 : 500), 1), 500);
    const skip = (page - 1) * limit;

    const [customers, total] = await Promise.all([
      User.aggregate([
        { $match: { role: 'customer' } },
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: 'orders',
            localField: '_id',
            foreignField: 'user',
            as: 'orders'
          }
        },
        {
          $project: {
            _id: 1,
            name: 1,
            email: 1,
            phone: 1,
            createdAt: 1,
            orderCount: { $size: '$orders' },
            totalSpent: { $sum: '$orders.total' }
          }
        }
      ]),
      hasPagination ? User.countDocuments({ role: 'customer' }) : Promise.resolve(null)
    ]);

    if (hasPagination) {
      return res.json({
        customers,
        page,
        pages: Math.ceil(total / limit),
        total
      });
    }

    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recent admin audit logs
// @route   GET /api/admin/audit-logs
// @access  Private/Admin
const getAuditLogs = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments({})
    ]);

    res.json({
      logs,
      page,
      pages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  getAuditLogs
};
