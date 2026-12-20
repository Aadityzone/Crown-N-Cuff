const crypto = require('crypto');
const Order = require('../models/Order');
const Shipment = require('../models/Shipment');
const Product = require('../models/Product');
const { createNotification } = require('./notificationController');
const delhiveryService = require('../services/delhiveryService');

/**
 * Helper to notify customer on shipping status updates
 */
async function notifyShippingUpdate(order, shipment, status) {
  const orderNumber = order._id.toString().slice(-8).toUpperCase();
  const awb = shipment.awb;

  const messages = {
    created: {
      type: 'order_confirmed',
      title: 'Shipment Manifested',
      message: `Your order #${orderNumber} has been packed. Delhivery AWB tracking number: ${awb}.`
    },
    picked_up: {
      type: 'order_shipped',
      title: 'Package Picked Up by Delhivery',
      message: `Delhivery has picked up your package for order #${orderNumber}. Tracking AWB: ${awb}.`
    },
    in_transit: {
      type: 'order_shipped',
      title: 'Order In Transit',
      message: `Your order #${orderNumber} is on its way via Delhivery Express.`
    },
    out_for_delivery: {
      type: 'order_shipped',
      title: 'Out for Delivery Today',
      message: `Your order #${orderNumber} is out for delivery today with a Delhivery courier executive.`
    },
    delivered: {
      type: 'order_delivered',
      title: 'Order Delivered Successfully',
      message: `Your order #${orderNumber} has been delivered. Enjoy your Crown & Cuff timepiece!`
    },
    cancelled: {
      type: 'order_cancelled',
      title: 'Shipment Cancelled',
      message: `The shipment for order #${orderNumber} has been cancelled.`
    }
  };

  const config = messages[status];
  const userId = order.user?._id || order.user;
  if (config && userId) {
    try {
      await createNotification({
        userId,
        type: config.type,
        title: config.title,
        message: config.message,
        orderId: order._id
      });
    } catch (e) {
      console.warn('Failed to send customer notification:', e.message);
    }
  }
}

/**
 * Shared helper: Load Product docs for order items to inspect weight & dimensions
 */
async function buildProductMapForOrder(order) {
  const productIds = (order.items || [])
    .map(i => i.product)
    .filter(Boolean);
  if (!productIds.length) return {};

  const products = await Product.find({ _id: { $in: productIds } })
    .select('_id name category weight dimensions');
  const map = {};
  for (const p of products) {
    map[p._id.toString()] = p;
  }
  return map;
}

/**
 * Shared helper: Map shipment status cleanly onto Order.orderStatus
 */
function syncOrderStatusFromShipment(order, mappedStatus) {
  let changed = false;
  if (mappedStatus === 'picked_up' && !['shipped', 'out_for_delivery', 'delivered'].includes(order.orderStatus)) {
    if (order.orderStatus !== 'processing') {
      order.orderStatus = 'processing';
      changed = true;
    }
  } else if (mappedStatus === 'in_transit' && !['out_for_delivery', 'delivered'].includes(order.orderStatus)) {
    if (order.orderStatus !== 'shipped') {
      order.orderStatus = 'shipped';
      changed = true;
    }
  } else if (mappedStatus === 'out_for_delivery' && order.orderStatus !== 'delivered') {
    if (order.orderStatus !== 'out_for_delivery') {
      order.orderStatus = 'out_for_delivery';
      changed = true;
    }
  } else if (mappedStatus === 'delivered' && order.orderStatus !== 'delivered') {
    order.orderStatus = 'delivered';
    order.paymentStatus = 'paid';
    changed = true;
  } else if (mappedStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
    order.orderStatus = 'cancelled';
    changed = true;
  }
  return changed;
}

/**
 * Shared idempotent shipment creator with Delhivery reconciliation before retry.
 * Used by both automatic order creation and admin Create/Retry actions.
 */
async function createOrReconcileShipmentForOrder(order, options = {}) {
  if (!order) {
    throw new Error('Order is required to create shipment.');
  }

  if (order.orderStatus === 'cancelled') {
    throw new Error('Cannot create shipment for a cancelled order.');
  }

  const isCod = order.paymentMethod === 'cod';
  if (!isCod && order.paymentStatus !== 'paid') {
    throw new Error('Cannot ship an unpaid prepaid order. Payment verification required.');
  }

  // Idempotency check in DB
  let existingShipment = await Shipment.findOne({ order: order._id });
  if (
    existingShipment &&
    existingShipment.awb &&
    ['created', 'pickup_pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'].includes(existingShipment.status)
  ) {
    return { shipment: existingShipment, alreadyExists: true };
  }

  // Phase 9: Reconcile with Delhivery first before retrying/creating so we never duplicate AWB
  const reconciled = await delhiveryService.reconcileShipmentByOrder(order);
  const productMap = options.productMap || await buildProductMapForOrder(order);

  let result;
  if (reconciled && reconciled.found) {
    const metrics = delhiveryService.calculatePackageMetrics(order, productMap);
    result = {
      success: true,
      awb: reconciled.awb,
      delhiveryShipmentId: reconciled.delhiveryShipmentId,
      status: reconciled.status,
      delhiveryStatus: reconciled.delhiveryStatus,
      statusDescription: reconciled.statusDescription,
      paymentType: isCod ? 'cod' : 'prepaid',
      codAmount: isCod ? Number(order.total) : 0,
      totalAmount: Number(order.total),
      pickupLocation: delhiveryService.pickupLocation,
      weight: metrics.weight,
      dimensions: metrics.dimensions,
      labelUrl: `/api/shipping/label/${order._id}`,
      estimatedDeliveryDate: reconciled.estimatedDeliveryDate || null,
      rawResponse: reconciled.rawResponse
    };
  } else {
    result = await delhiveryService.createShipment(order, {
      ...options,
      productMap
    });
  }

  const shipmentData = {
    order: order._id,
    awb: result.awb,
    delhiveryShipmentId: result.delhiveryShipmentId,
    provider: 'Delhivery',
    status: result.status,
    delhiveryStatus: result.delhiveryStatus,
    statusDescription: result.statusDescription,
    paymentType: result.paymentType,
    codAmount: result.codAmount,
    totalAmount: result.totalAmount,
    pickupLocation: result.pickupLocation,
    pickupStatus: 'pending',
    labelUrl: result.labelUrl,
    labelGeneratedAt: new Date(),
    estimatedDeliveryDate: result.estimatedDeliveryDate || null,
    weight: result.weight,
    dimensions: result.dimensions,
    shippingMode: options.shippingMode || 'Express',
    lastError: null,
    lastTrackedAt: new Date(),
    rawResponse: result.rawResponse
  };

  let shipment;
  if (existingShipment) {
    Object.assign(existingShipment, shipmentData);
    existingShipment.trackingEvents.push({
      status: 'Shipment Manifested',
      statusCode: 'MANIFESTED',
      description: result.statusDescription,
      location: result.pickupLocation,
      timestamp: new Date()
    });
    shipment = await existingShipment.save();
  } else {
    shipment = await Shipment.create({
      ...shipmentData,
      trackingEvents: [
        {
          status: 'Shipment Manifested',
          statusCode: 'MANIFESTED',
          description: result.statusDescription,
          location: result.pickupLocation,
          timestamp: new Date()
        }
      ]
    });
  }

  order.shipment = shipment._id;
  order.shippingDetails = {
    awb: shipment.awb,
    courier: 'Delhivery Express',
    trackingUrl: `https://www.delhivery.com/track/package/${shipment.awb}`,
    labelUrl: shipment.labelUrl,
    estimatedDeliveryDate: shipment.estimatedDeliveryDate || null
  };

  if (order.orderStatus === 'pending') {
    order.orderStatus = 'confirmed';
  }
  await order.save();

  await notifyShippingUpdate(order, shipment, 'created');

  return { shipment, alreadyExists: false };
}

/**
 * Record failed shipment attempt in DB cleanly for admin retry visibility
 */
async function recordFailedShipmentAttempt(order, errorMessage) {
  try {
    const isCod = order.paymentMethod === 'cod';
    let existing = await Shipment.findOne({ order: order._id });
    if (existing) {
      existing.status = 'failed';
      existing.delhiveryStatus = 'Failed Creation';
      existing.statusDescription = errorMessage;
      existing.lastError = errorMessage;
      existing.retryCount = (existing.retryCount || 0) + 1;
      await existing.save();
      return existing;
    }

    const failedShipment = await Shipment.create({
      order: order._id,
      provider: 'Delhivery',
      status: 'failed',
      delhiveryStatus: 'Failed Creation',
      statusDescription: errorMessage,
      paymentType: isCod ? 'cod' : 'prepaid',
      codAmount: isCod ? Number(order.total) : 0,
      totalAmount: Number(order.total),
      pickupLocation: process.env.DELHIVERY_PICKUP_LOCATION || 'CROWN N CUFF B2C',
      lastError: errorMessage,
      retryCount: 1
    });
    order.shipment = failedShipment._id;
    await order.save();
    return failedShipment;
  } catch (e) {
    console.warn('[Shipping] Failed to persist error state:', e.message);
    return null;
  }
}

/**
 * @desc    Create a new Delhivery shipment for an order
 * @route   POST /api/shipping/create/:orderId
 * @access  Private/Admin
 */
const createShipment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { shippingMode } = req.body || {};

    const order = await Order.findById(orderId).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.orderStatus === 'cancelled') {
      return res.status(400).json({ message: 'Cannot create shipment for a cancelled order.' });
    }

    if (order.paymentMethod !== 'cod' && order.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'Cannot ship an unpaid prepaid order. Payment verification required.' });
    }

    try {
      const { shipment, alreadyExists } = await createOrReconcileShipmentForOrder(order, {
        shippingMode: shippingMode || 'Express'
      });

      return res.status(alreadyExists ? 200 : 201).json({
        success: true,
        alreadyExists,
        message: alreadyExists
          ? 'Shipment already exists for this order.'
          : 'Delhivery shipment created successfully.',
        shipment
      });
    } catch (creationErr) {
      await recordFailedShipmentAttempt(order, creationErr.message);
      return res.status(400).json({ message: creationErr.message || 'Failed to create Delhivery shipment.' });
    }
  } catch (error) {
    console.error('Shipment creation error:', error);
    return res.status(500).json({ message: error.message || 'Failed to create Delhivery shipment.' });
  }
};

/**
 * @desc    Retry failed shipment creation (reconciles with Delhivery first)
 * @route   POST /api/shipping/retry/:orderId
 * @access  Private/Admin
 */
const retryShipment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const shipment = await Shipment.findOne({ order: order._id });
    if (shipment) {
      shipment.retryCount = (shipment.retryCount || 0) + 1;
      await shipment.save();
    }

    return createShipment(req, res);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Schedule courier pickup for an order
 * @route   POST /api/shipping/schedule-pickup/:orderId
 * @access  Private/Admin
 */
const schedulePickup = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { pickupDate, pickupTime } = req.body || {};

    const shipment = await Shipment.findOne({ order: orderId });
    if (!shipment || !shipment.awb) {
      return res.status(404).json({ message: 'No active shipment found with an AWB for this order. Create shipment first.' });
    }

    try {
      const result = await delhiveryService.schedulePickup({
        pickupDate,
        pickupTime: pickupTime || '14:00:00',
        packageCount: 1
      });

      if (result.status !== 'confirmed') {
        shipment.pickupStatus = 'failed';
        shipment.lastError = 'Pickup was not confirmed by Delhivery.';
        await shipment.save();
        return res.status(502).json({ message: 'Pickup was not confirmed by Delhivery.' });
      }

      shipment.pickupStatus = 'confirmed';
      shipment.pickupDate = new Date(result.pickupDate);
      shipment.pickupToken = result.pickupToken;
      shipment.pickupDetails = result.rawResponse;
      shipment.lastError = null;

      if (shipment.status === 'created') {
        shipment.status = 'pickup_pending';
      }

      shipment.trackingEvents.push({
        status: 'Pickup Scheduled',
        statusCode: 'PICKUP_SCHEDULED',
        description: result.message,
        location: shipment.pickupLocation,
        timestamp: new Date()
      });

      await shipment.save();

      return res.json({
        success: true,
        message: result.message,
        pickupToken: result.pickupToken,
        pickupDate: result.pickupDate,
        shipment
      });
    } catch (pickupErr) {
      shipment.pickupStatus = 'failed';
      shipment.lastError = pickupErr.message;
      await shipment.save();
      return res.status(502).json({ message: pickupErr.message || 'Failed to schedule pickup with Delhivery.' });
    }
  } catch (error) {
    console.error('Pickup scheduling error:', error);
    return res.status(500).json({ message: error.message || 'Failed to schedule pickup with Delhivery.' });
  }
};

/**
 * @desc    Get or render shipping label / packing slip
 * @route   GET /api/shipping/label/:orderId
 * @access  Private/Admin
 */
const getShippingLabel = async (req, res) => {
  try {
    const { orderId } = req.params;
    const isDownload = req.query.download === '1' || req.query.download === 'true';
    const shipment = await Shipment.findOne({ order: orderId });
    const order = await Order.findById(orderId);

    if (!shipment || !shipment.awb) {
      return res.status(404).send('<h1>No shipment or AWB found for this order</h1>');
    }

    const labelResult = await delhiveryService.getShippingLabel(shipment.awb, shipment, order);

    if (isDownload) {
      const ext = labelResult.type === 'pdf' ? 'pdf' : labelResult.type === 'json' ? 'json' : 'html';
      res.setHeader('Content-Disposition', `attachment; filename="delhivery-label-${shipment.awb}.${ext}"`);
    }

    if (labelResult.type === 'pdf') {
      res.setHeader('Content-Type', 'application/pdf');
      return res.send(labelResult.data);
    } else if (labelResult.type === 'html') {
      res.setHeader('Content-Type', 'text/html');
      return res.send(labelResult.data);
    } else {
      return res.json(labelResult.data);
    }
  } catch (error) {
    console.error('Shipping label error:', error);
    return res.status(500).send(`<h1>Failed to generate shipping label</h1><p>${error.message}</p>`);
  }
};

/**
 * @desc    Track shipment in real-time
 * @route   GET /api/shipping/track/:orderId
 * @access  Private
 */
const trackShipment = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to track this shipment' });
    }

    let shipment = await Shipment.findOne({ order: order._id });
    if (!shipment || !shipment.awb) {
      return res.status(404).json({
        message: 'No Delhivery shipment has been generated for this order yet.',
        orderStatus: order.orderStatus
      });
    }

    const tracking = await delhiveryService.trackShipment(shipment.awb);

    const previousStatus = shipment.status;
    shipment.status = tracking.status;
    shipment.delhiveryStatus = tracking.delhiveryStatus;
    shipment.statusDescription = tracking.statusDescription;

    if (tracking.estimatedDeliveryDate) {
      shipment.estimatedDeliveryDate = tracking.estimatedDeliveryDate;
      if (order.shippingDetails) {
        order.shippingDetails.estimatedDeliveryDate = tracking.estimatedDeliveryDate;
      }
    }

    if (tracking.trackingEvents && tracking.trackingEvents.length > 0) {
      const existingKeys = new Set(
        shipment.trackingEvents.map(e => `${e.statusCode || e.status}|${new Date(e.timestamp).getTime()}`)
      );
      for (const ev of tracking.trackingEvents) {
        const key = `${ev.statusCode || ev.status}|${new Date(ev.timestamp).getTime()}`;
        if (!existingKeys.has(key)) {
          shipment.trackingEvents.push(ev);
          existingKeys.add(key);
        }
      }
      shipment.trackingEvents.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    }

    shipment.lastTrackedAt = new Date();
    await shipment.save();

    if (syncOrderStatusFromShipment(order, tracking.status)) {
      await order.save();
    }

    if (previousStatus !== tracking.status) {
      await notifyShippingUpdate(order, shipment, tracking.status);
    }

    return res.json({
      success: true,
      awb: shipment.awb,
      courier: 'Delhivery Express',
      status: shipment.status,
      delhiveryStatus: shipment.delhiveryStatus,
      statusDescription: shipment.statusDescription,
      estimatedDeliveryDate: shipment.estimatedDeliveryDate || null,
      trackingEvents: shipment.trackingEvents,
      lastTrackedAt: shipment.lastTrackedAt,
      trackingUrl: `https://www.delhivery.com/track/package/${shipment.awb}`
    });
  } catch (error) {
    console.error('Track shipment error:', error);
    return res.status(500).json({ message: error.message || 'Failed to track Delhivery shipment.' });
  }
};

/**
 * @desc    Cancel shipment
 * @route   POST /api/shipping/cancel/:orderId
 * @access  Private/Admin
 */
const cancelShipment = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason = 'Order cancelled by merchant' } = req.body || {};

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const shipment = await Shipment.findOne({ order: orderId });
    if (!shipment) {
      return res.status(404).json({ message: 'No shipment found for this order' });
    }

    if (['delivered', 'returned'].includes(shipment.status)) {
      return res.status(400).json({ message: 'Cannot cancel a shipment that has already been delivered or returned.' });
    }

    const cancelResult = await delhiveryService.cancelShipment(shipment.awb, reason);

    shipment.status = 'cancelled';
    shipment.pickupStatus = 'cancelled';
    shipment.cancellationReason = reason;
    shipment.cancelledAt = new Date();
    shipment.trackingEvents.push({
      status: 'Shipment Cancelled',
      statusCode: 'CANCELLED',
      description: reason,
      location: shipment.pickupLocation,
      timestamp: new Date()
    });

    await shipment.save();

    order.orderStatus = 'cancelled';
    await order.save();

    await notifyShippingUpdate(order, shipment, 'cancelled');

    return res.json({
      success: true,
      message: 'Shipment cancelled successfully.',
      result: cancelResult,
      shipment
    });
  } catch (error) {
    console.error('Cancel shipment error:', error);
    return res.status(500).json({ message: error.message || 'Failed to cancel shipment.' });
  }
};

/**
 * @desc    Get all shipments with status, paymentType, date range, and Order ID/AWB filters
 * @route   GET /api/shipping/admin/shipments
 * @access  Private/Admin
 */
const getAllShipmentsAdmin = async (req, res) => {
  try {
    const { status, paymentType, search, dateFrom, dateTo, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (paymentType && paymentType !== 'all') {
      filter.paymentType = paymentType;
    }
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) {
        filter.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    if (search && search.trim()) {
      const q = search.trim().replace(/^#/, '').replace(/^CC-/i, '');
      const matchingOrders = await Order.find({}).select('_id');
      const matchedOrderIds = matchingOrders
        .filter(o => o._id.toString().toLowerCase().includes(q.toLowerCase()))
        .map(o => o._id);

      filter.$or = [
        { awb: { $regex: q, $options: 'i' } },
        { delhiveryShipmentId: { $regex: q, $options: 'i' } },
        ...(matchedOrderIds.length > 0 ? [{ order: { $in: matchedOrderIds } }] : [])
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [shipments, total] = await Promise.all([
      Shipment.find(filter)
        .populate({
          path: 'order',
          populate: { path: 'user', select: 'name email phone' }
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Shipment.countDocuments(filter)
    ]);

    return res.json({
      shipments,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)) || 1
    });
  } catch (error) {
    console.error('Get shipments error:', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get paid/COD orders that do not yet have an active shipment so admin can dispatch them
 * @route   GET /api/shipping/admin/eligible-orders
 * @access  Private/Admin
 */
const getEligibleUnshippedOrdersAdmin = async (req, res) => {
  try {
    const shippedOrderIds = await Shipment.distinct('order');
    const eligibleOrders = await Order.find({
      _id: { $nin: shippedOrderIds },
      orderStatus: { $ne: 'cancelled' },
      $or: [{ paymentStatus: 'paid' }, { paymentMethod: 'cod' }]
    })
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(50);

    return res.json({ orders: eligibleOrders });
  } catch (error) {
    console.error('Eligible orders error:', error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delhivery Scan Event Webhook
 * @route   POST /api/shipping/webhook/delhivery
 * @access  Public (Secret-verified when DELHIVERY_WEBHOOK_SECRET is configured)
 */
const handleDelhiveryWebhook = async (req, res) => {
  try {
    const payload = req.body || {};

    const webhookSecret = process.env.DELHIVERY_WEBHOOK_SECRET;
    if (!webhookSecret || webhookSecret.trim() === '') {
      console.error('[Delhivery Webhook] Rejected call: DELHIVERY_WEBHOOK_SECRET is not configured.');
      return res.status(401).json({ message: 'Webhook verification is not configured' });
    }

    const rawHeader = req.headers['x-delhivery-token'] || req.headers['x-webhook-secret'] || req.headers['authorization'] || '';
    const tokenValue = String(rawHeader).replace(/^Bearer\s+/i, '').trim();

    const expectedBuf = Buffer.from(webhookSecret.trim());
    const actualBuf = Buffer.from(tokenValue);
    const isMatch = expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isMatch) {
      console.warn('[Delhivery Webhook] Unauthorized webhook attempt rejected.');
      return res.status(401).json({ message: 'Unauthorized webhook call' });
    }

    const waybill = payload.waybill || payload.awb || payload.Waybill || payload.Shipment?.Waybill;
    if (!waybill) {
      return res.status(400).json({ message: 'Missing waybill / AWB in webhook payload' });
    }

    const shipment = await Shipment.findOne({ awb: String(waybill).trim() }).populate('order');
    if (!shipment) {
      console.warn(`[Delhivery Webhook] Shipment not found for AWB: ${String(waybill).trim()}`);
      return res.status(200).json({ message: 'Acknowledged, shipment not tracked in system' });
    }

    const rawStatus = payload.status || payload.Status?.Status || payload.scan_type || 'Status Update';
    const mappedStatus = delhiveryService.mapDelhiveryStatusToInternal(rawStatus);

    const eventTime = new Date(payload.timestamp || payload.scan_date_time || Date.now());
    const statusKey = String(payload.status_code || rawStatus).trim();
    const isDuplicate = shipment.trackingEvents.some(e =>
      String(e.statusCode || e.status).trim() === statusKey &&
      Math.abs(new Date(e.timestamp).getTime() - eventTime.getTime()) < 60000
    );

    if (!isDuplicate) {
      shipment.trackingEvents.push({
        status: rawStatus,
        statusCode: payload.status_code || '',
        description: payload.instructions || payload.remark || rawStatus,
        location: payload.location || payload.scanned_location || '',
        timestamp: eventTime,
        raw: payload
      });
    }

    const previousStatus = shipment.status;
    shipment.status = mappedStatus;
    shipment.delhiveryStatus = rawStatus;
    shipment.lastTrackedAt = new Date();
    await shipment.save();

    if (shipment.order) {
      const order = await Order.findById(shipment.order._id);
      if (order) {
        if (syncOrderStatusFromShipment(order, mappedStatus)) {
          await order.save();
        }
        if (previousStatus !== mappedStatus) {
          await notifyShippingUpdate(order, shipment, mappedStatus);
        }
      }
    }

    return res.status(200).json({ success: true, duplicateEvent: isDuplicate, message: 'Webhook event processed successfully' });
  } catch (error) {
    console.error('[Delhivery Webhook Error]:', error.message);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createShipment,
  retryShipment,
  schedulePickup,
  getShippingLabel,
  trackShipment,
  cancelShipment,
  getAllShipmentsAdmin,
  getEligibleUnshippedOrdersAdmin,
  handleDelhiveryWebhook,
  createOrReconcileShipmentForOrder,
  recordFailedShipmentAttempt
};
