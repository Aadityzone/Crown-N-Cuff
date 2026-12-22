const crypto = require('crypto');
const Razorpay = require('razorpay');

const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const {
  createOrReconcileShipmentForOrder,
  recordFailedShipmentAttempt
} = require('./shippingController');
const {
  createNotification,
} = require('./notificationController');
const delhiveryService = require('../services/delhiveryService');
const { sendAdminOrderWhatsApp } = require('../services/whatsappService');
const { sendOrderConfirmationEmail } = require('../services/emailService');
const { evaluateCouponForSubtotal } = require('./couponController');

const isPlaceholderKey = (val) =>
  !val || val.includes('your_razorpay_key');

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (isPlaceholderKey(keyId) || isPlaceholderKey(keySecret)) {
    const err = new Error('Razorpay API credentials are not configured on the server.');
    err.statusCode = 500;
    throw err;
  }

  return {
    razorpay: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret
  };
};

const verifyRazorpaySignature = (orderId, paymentId, signature, keySecret) => {
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(String(signature || ''), 'utf8');

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
};

const calculateOrderFromItems = async (rawItems, couponCode = '') => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    const err = new Error('No order items');
    err.statusCode = 400;
    throw err;
  }

  // Aggregate quantities per product ID so stock & pricing are validated cleanly
  const quantityByProduct = new Map();
  for (const item of rawItems) {
    const productId = item?.product?._id?.toString() || item?.product?.toString();
    const qty = Number(item?.quantity);

    if (!productId || !Number.isInteger(qty) || qty < 1) {
      const err = new Error('Invalid order item or quantity.');
      err.statusCode = 400;
      throw err;
    }

    quantityByProduct.set(productId, (quantityByProduct.get(productId) || 0) + qty);
  }

  const productIds = Array.from(quantityByProduct.keys());
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  let grossSubtotal = 0;
  let discount = 0;

  for (const [productId, quantity] of quantityByProduct.entries()) {
    const product = productMap.get(productId);
    if (!product) {
      const err = new Error(`Product ${productId} not found`);
      err.statusCode = 404;
      throw err;
    }

    if (product.stock < quantity) {
      const err = new Error(
        `Insufficient stock for product ${product.name}. Available stock: ${product.stock}`
      );
      err.statusCode = 400;
      throw err;
    }

    const basePrice = Number(product.price || 0);
    const effectivePrice = Number(product.discountPrice || product.price || 0);

    if (!Number.isFinite(effectivePrice) || effectivePrice <= 0) {
      const err = new Error(`Product ${product.name} does not have a valid price.`);
      err.statusCode = 400;
      throw err;
    }

    grossSubtotal += (basePrice || effectivePrice) * quantity;
    if (product.discountPrice && basePrice > product.discountPrice) {
      discount += (basePrice - product.discountPrice) * quantity;
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || '/placeholder.png',
      quantity,
      price: effectivePrice
    });
  }

  const discountedSubtotal = grossSubtotal - discount;
  let couponDiscount = 0;
  let appliedCoupon = null;
  let appliedCouponCode = '';

  if (couponCode && String(couponCode).trim()) {
    const couponEval = await evaluateCouponForSubtotal(couponCode, discountedSubtotal);
    if (couponEval) {
      couponDiscount = couponEval.couponDiscount;
      appliedCoupon = couponEval.coupon;
      appliedCouponCode = couponEval.code;
    }
  }

  const netSubtotal = Math.max(1, discountedSubtotal - couponDiscount);
  const shipping = netSubtotal > 500 || netSubtotal === 0 ? 0 : 50;
  const tax = Math.round(netSubtotal * 0.08);
  const total = netSubtotal + shipping + tax;

  return {
    orderItems,
    quantityByProduct,
    subtotal: discountedSubtotal,
    discount,
    couponCode: appliedCouponCode,
    couponDiscount,
    appliedCoupon,
    shipping,
    tax,
    total
  };
};

// @desc    Create Razorpay payment order
// @route   POST /api/orders/create-payment
// @access  Public (supports logged-in & guest checkout)
const createPaymentOrder = async (req, res) => {
  try {
    const { razorpay, keyId } = getRazorpayClient();
    const { items, amount, currency = 'INR', shippingAddress, couponCode, guestEmail } = req.body;

    if (!req.user) {
      const cleanEmail = String(guestEmail || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ message: 'Please enter a valid email address for your order receipt.' });
      }
    }

    if (shippingAddress) {
      try {
        delhiveryService.validateShippingAddress(shippingAddress);
      } catch (addrErr) {
        return res.status(400).json({ message: addrErr.message });
      }
    }

    let payableAmount = null;

    if (Array.isArray(items) && items.length > 0) {
      const calculated = await calculateOrderFromItems(items, couponCode);
      payableAmount = calculated.total;
    } else if (req.user) {
      const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
      if (cart && cart.items.length > 0) {
        const calculated = await calculateOrderFromItems(
          cart.items.map((item) => ({ product: item.product?._id, quantity: item.quantity })),
          couponCode
        );
        payableAmount = calculated.total;
      } else {
        payableAmount = Number(amount);
      }
    } else {
      payableAmount = Number(amount);
    }

    if (!payableAmount || Number(payableAmount) < 1) {
      return res.status(400).json({
        message: 'Amount must be at least ₹1.'
      });
    }

    const amountInPaise = Math.round(Number(payableAmount) * 100);

    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({
        message: 'Minimum payment amount is 100 paise (₹1).'
      });
    }

    const options = {
      amount: amountInPaise,
      currency,
      receipt: `receipt_${req.user ? req.user._id : 'guest'}_${Date.now()}`,
      notes: {
        userId: req.user ? req.user._id.toString() : 'guest'
      }
    };

    const razorpayOrder = await razorpay.orders.create(options);

    res.status(201).json({
      order_id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key_id: keyId,
      mode: keyId.startsWith('rzp_live_') ? 'live' : 'test'
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);

    const isSdkNetworkError =
      error instanceof TypeError &&
      String(error.message || '').includes("reading 'status'");

    if (isSdkNetworkError) {
      return res.status(502).json({
        message: 'Unable to reach Razorpay payment gateway. Please check your internet connection and try again.'
      });
    }

    const statusCode = error.statusCode === 401 ? 401 : (error.statusCode || 500);
    res.status(statusCode).json({
      message: error.error?.description || error.message || 'Failed to create payment order.'
    });
  }
};


// @desc    Verify Razorpay payment
// @route   POST /api/orders/verify-payment
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const { razorpay, keySecret } = getRazorpayClient();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        message: 'Missing payment verification details.'
      });
    }

    if (!verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, keySecret)) {
      return res.status(400).json({
        message: 'Payment verification failed.'
      });
    }

    const rzpPayment = await razorpay.payments.fetch(razorpay_payment_id);
    if (!rzpPayment || rzpPayment.order_id !== razorpay_order_id) {
      return res.status(400).json({
        message: 'Payment does not match the Razorpay order.'
      });
    }

    if (!['authorized', 'captured'].includes(rzpPayment.status)) {
      return res.status(400).json({
        message: `Payment is not completed (status: ${rzpPayment.status}).`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully.',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentStatus: rzpPayment.status,
      paymentMethod: rzpPayment.method
    });
  } catch (error) {
    console.error('Payment verification error:', error);

    res.status(error.statusCode || 500).json({
      message: error.error?.description || error.message || 'Payment verification failed.'
    });
  }
};


// @desc    Create new order after successful Razorpay payment or Cash on Delivery (COD)
// @route   POST /api/orders
// @access  Public (supports logged-in & guest checkout)
const createOrder = async (req, res) => {
  const {
    items,
    shippingAddress,
    paymentMethod,
    couponCode,
    guestEmail,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature
  } = req.body;

  const isCodOrder = String(paymentMethod || '').toLowerCase() === 'cod';
  const cleanGuestEmail = String(guestEmail || '').trim().toLowerCase();
  const decrementedItems = [];
  let incrementedCouponId = null;

  try {
    if (!req.user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanGuestEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address for order confirmation & tracking.'
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        message: 'No order items'
      });
    }

    try {
      delhiveryService.validateShippingAddress(shippingAddress);
    } catch (addrErr) {
      return res.status(400).json({ message: addrErr.message });
    }

    let resolvedPaymentMethod = 'razorpay';
    let verifiedRazorpayPayment = null;

    if (isCodOrder) {
      if (process.env.ENABLE_COD === 'false') {
        return res.status(400).json({ message: 'Cash on Delivery is currently unavailable.' });
      }
      resolvedPaymentMethod = 'cod';
    } else {
      const { razorpay, keySecret } = getRazorpayClient();

      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return res.status(400).json({
          message: 'Complete payment verification details are required.'
        });
      }

      // Idempotency: return existing order if this Razorpay transaction already created one
      const existingOrder = await Order.findOne({
        $or: [{ razorpayOrderId }, { razorpayPaymentId }]
      }).populate('shipment');

      if (existingOrder) {
        if (req.user && existingOrder.user && existingOrder.user.toString() !== req.user._id.toString()) {
          return res.status(409).json({
            message: 'This payment has already been used for another order.'
          });
        }
        if (!req.user && existingOrder.guestEmail && existingOrder.guestEmail !== cleanGuestEmail) {
          return res.status(409).json({
            message: 'This payment has already been used for another order.'
          });
        }
        return res.status(200).json(existingOrder);
      }

      // Verify Razorpay cryptographic signature
      if (!verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature, keySecret)) {
        return res.status(400).json({
          message: 'Payment signature verification failed.'
        });
      }

      // Verify payment directly with Razorpay API
      let rzpPayment = await razorpay.payments.fetch(razorpayPaymentId);
      if (!rzpPayment || rzpPayment.order_id !== razorpayOrderId) {
        return res.status(400).json({
          message: 'Payment does not match the Razorpay order.'
        });
      }

      if (rzpPayment.status === 'authorized') {
        rzpPayment = await razorpay.payments.capture(
          razorpayPaymentId,
          rzpPayment.amount,
          rzpPayment.currency
        );
      }

      if (rzpPayment.status !== 'captured') {
        return res.status(400).json({
          message: `Payment was not captured (status: ${rzpPayment.status}).`
        });
      }

      resolvedPaymentMethod = rzpPayment.method || paymentMethod || 'razorpay';
      verifiedRazorpayPayment = rzpPayment;
    }

    // Recompute authoritative totals from DB and validate stock, coupon & paid amount
    const {
      orderItems,
      quantityByProduct,
      subtotal,
      discount,
      couponCode: appliedCouponCode,
      couponDiscount,
      appliedCoupon,
      shipping,
      tax,
      total
    } = await calculateOrderFromItems(items, couponCode);

    if (!isCodOrder) {
      const expectedAmountPaise = Math.round(total * 100);
      if (Number(verifiedRazorpayPayment.amount) !== expectedAmountPaise) {
        return res.status(400).json({
          message: 'Paid amount does not match order total.'
        });
      }
    }

    // Atomically reserve coupon usage if applied
    if (appliedCoupon) {
      const updatedCoupon = await Coupon.findOneAndUpdate(
        {
          _id: appliedCoupon._id,
          isActive: true,
          $or: [
            { usageLimit: null },
            { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
          ]
        },
        { $inc: { usedCount: 1 } },
        { new: true }
      );
      if (!updatedCoupon) {
        return res.status(400).json({ message: 'This coupon has reached its usage limit.' });
      }
      incrementedCouponId = updatedCoupon._id;
    }

    // Atomically decrement stock with rollback protection
    for (const [productId, quantity] of quantityByProduct.entries()) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        const err = new Error('Insufficient stock while finalizing your order.');
        err.statusCode = 400;
        throw err;
      }

      decrementedItems.push({ productId, quantity });
    }

    // Create order (paid Razorpay or confirmed COD)
    const order = new Order({
      user: req.user?._id || undefined,
      guestEmail: req.user ? req.user.email : cleanGuestEmail,
      isGuestOrder: !req.user,
      items: orderItems,
      shippingAddress,
      subtotal,
      discount,
      couponCode: appliedCouponCode,
      couponDiscount,
      shipping,
      tax,
      total,
      paymentMethod: resolvedPaymentMethod,
      paymentStatus: isCodOrder ? 'pending' : 'paid',
      ...(isCodOrder ? {} : { razorpayOrderId, razorpayPaymentId, paidAt: new Date() }),
      orderStatus: isCodOrder ? 'confirmed' : 'pending'
    });

    const createdOrder = await order.save();
    // Order persisted — do not roll back stock/coupon on post-order notification/shipping steps
    decrementedItems.length = 0;
    incrementedCouponId = null;

    if (req.user) {
      // Create customer web notification
      await createNotification({
        userId: req.user._id,
        type: 'order_placed',
        title: 'Order Placed Successfully',
        message: `Your order #${createdOrder._id
          .toString()
          .slice(-8)
          .toUpperCase()} has been placed successfully.`,
        orderId: createdOrder._id,
      });
    }

    // Notify admins on web only when explicitly enabled (WhatsApp/Telegram alert handles admin orders)
    if (process.env.ADMIN_WEB_NOTIFICATIONS === 'true') {
      const admins = await User.find({
        role: 'admin',
      }).select('_id');

      for (const adminUser of admins) {
        await createNotification({
          userId: adminUser._id,
          type: 'order_placed',
          title: 'New Order Received',
          message: `A new order #${createdOrder._id
            .toString()
            .slice(-8)
            .toUpperCase()} has been placed.`,
          orderId: createdOrder._id,
        });
      }
    }

    if (req.user) {
      // Save shipping address to user's account
      const user = await User.findById(req.user._id);

      if (user && shippingAddress) {
        const addressExists = user.addresses.some(
          (address) =>
            address.street === shippingAddress.street &&
            address.city === shippingAddress.city &&
            address.state === shippingAddress.state &&
            address.postalCode === shippingAddress.postalCode &&
            address.country === shippingAddress.country
        );

        if (!addressExists) {
          user.addresses.push({
            street: shippingAddress.street,
            city: shippingAddress.city,
            state: shippingAddress.state,
            postalCode: shippingAddress.postalCode,
            country: shippingAddress.country,
            isDefault: user.addresses.length === 0
          });

          await user.save();
        }
      }
    }

    // Skip live Delhivery auto-manifest for Razorpay Test Mode orders so fake test payments never summon a real courier
    const isRazorpayTestOrder =
      !isCodOrder &&
      String(process.env.RAZORPAY_KEY_ID || '').trim().startsWith('rzp_test_');

    if (isRazorpayTestOrder) {
      console.info(`[Auto Shipping] Skipped live Delhivery manifest for Razorpay Test Mode order ${createdOrder._id}`);
    } else {
      // Automatically create Delhivery shipment for verified live paid or confirmed COD orders
      try {
        await createOrReconcileShipmentForOrder(createdOrder);
      } catch (shipmentErr) {
        console.warn('[Auto Shipping] Delhivery automated shipment creation warning:', shipmentErr.message);
        await recordFailedShipmentAttempt(createdOrder, shipmentErr.message);
      }
    }

    const populatedOrder = await Order.findById(createdOrder._id).populate('shipment');
    const recipientEmail = req.user?.email || cleanGuestEmail;

    // Send customer confirmation email + admin Telegram/WhatsApp alert (non-blocking)
    sendOrderConfirmationEmail({ order: populatedOrder || createdOrder, to: recipientEmail }).catch(() => {});
    sendAdminOrderWhatsApp(populatedOrder || createdOrder).catch(() => {});

    res.status(201).json(populatedOrder || createdOrder);
  } catch (error) {
    for (const item of decrementedItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity }
      }).catch(() => {});
    }
    if (incrementedCouponId) {
      await Coupon.findByIdAndUpdate(incrementedCouponId, {
        $inc: { usedCount: -1 }
      }).catch(() => {});
    }

    console.error('Create order error:', error);

    res.status(error.statusCode || 500).json({
      message: error.error?.description || error.message
    });
  }
};


// @desc    Get logged in user orders
// @route   GET /api/orders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order
      .find({ user: req.user._id })
      .populate('shipment')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order
      .findById(req.params.id)
      .populate('user', 'name email')
      .populate('shipment');

    if (!order) {
      return res.status(404).json({
        message: 'Order not found'
      });
    }

    // Check ownership or admin access
    if (
      order.user?._id?.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        message: 'Not authorized to view this order'
      });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// @desc    Public guest/customer order tracking by Order ID + matching Email or Phone
// @route   POST /api/orders/track-guest
// @access  Public (verified by Order ID + matching email/phone)
const trackGuestOrder = async (req, res) => {
  try {
    const rawOrderId = String(req.body?.orderId || '').trim().replace(/^#/, '');
    const rawContact = String(req.body?.contact || '').trim();

    if (!rawOrderId || !rawContact) {
      return res.status(400).json({
        message: 'Enter both your Order ID (or last 8 characters) and Email / Phone.'
      });
    }

    const cleanEmail = rawContact.toLowerCase();
    const cleanPhone = rawContact.replace(/[^\d]/g, '').slice(-10);

    let candidates = [];
    if (/^[a-f0-9]{24}$/i.test(rawOrderId)) {
      const exact = await Order.findById(rawOrderId)
        .populate('user', 'email')
        .populate('shipment');
      if (exact) candidates = [exact];
    } else if (/^[a-f0-9]{6,12}$/i.test(rawOrderId)) {
      const matchingUsers = cleanEmail.includes('@')
        ? await User.find({ email: cleanEmail }).select('_id')
        : [];
      const userIds = matchingUsers.map((u) => u._id);

      const queryOr = [];
      if (cleanEmail.includes('@')) queryOr.push({ guestEmail: cleanEmail });
      if (cleanPhone.length === 10) queryOr.push({ 'shippingAddress.phone': cleanPhone });
      if (userIds.length > 0) queryOr.push({ user: { $in: userIds } });

      if (queryOr.length > 0) {
        const orders = await Order.find({ $or: queryOr })
          .populate('user', 'email')
          .populate('shipment')
          .sort({ createdAt: -1 })
          .limit(30);
        const upperNeedle = rawOrderId.toUpperCase();
        candidates = orders.filter((o) => o._id.toString().toUpperCase().endsWith(upperNeedle));
      }
    }

    const matchedOrder = candidates.find((order) => {
      const orderEmail = String(order.guestEmail || order.user?.email || '').toLowerCase();
      const orderPhone = String(order.shippingAddress?.phone || '').replace(/[^\d]/g, '').slice(-10);
      const emailMatches = cleanEmail.includes('@') && orderEmail && orderEmail === cleanEmail;
      const phoneMatches = cleanPhone.length === 10 && orderPhone && orderPhone === cleanPhone;
      return emailMatches || phoneMatches;
    });

    if (!matchedOrder) {
      return res.status(404).json({
        message: 'No order found matching that Order ID and Email / Phone.'
      });
    }

    return res.json({
      _id: matchedOrder._id,
      createdAt: matchedOrder.createdAt,
      items: matchedOrder.items,
      shippingAddress: matchedOrder.shippingAddress,
      subtotal: matchedOrder.subtotal,
      discount: matchedOrder.discount,
      couponCode: matchedOrder.couponCode,
      couponDiscount: matchedOrder.couponDiscount,
      shipping: matchedOrder.shipping,
      tax: matchedOrder.tax,
      total: matchedOrder.total,
      paymentMethod: matchedOrder.paymentMethod,
      paymentStatus: matchedOrder.paymentStatus,
      orderStatus: matchedOrder.orderStatus,
      shippingDetails: matchedOrder.shippingDetails,
      shipment: matchedOrder.shipment
    });
  } catch (error) {
    console.error('Guest tracking error:', error.message);
    return res.status(500).json({ message: 'Unable to retrieve order details.' });
  }
};


// @desc    Razorpay server-to-server webhook (reconciles captured/failed payments)
// @route   POST /api/orders/webhook/razorpay
// @access  Public (X-Razorpay-Signature verified)
const handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret || !webhookSecret.trim()) {
      console.error('[Razorpay Webhook] Rejected: RAZORPAY_WEBHOOK_SECRET is not configured.');
      return res.status(401).json({ message: 'Webhook secret not configured.' });
    }

    const receivedSignature = req.headers['x-razorpay-signature'];
    if (!receivedSignature || !req.rawBody) {
      return res.status(401).json({ message: 'Missing webhook signature or payload.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret.trim())
      .update(req.rawBody)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const receivedBuf = Buffer.from(String(receivedSignature), 'utf8');
    const valid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!valid) {
      console.warn('[Razorpay Webhook] Invalid webhook signature rejected.');
      return res.status(401).json({ message: 'Invalid webhook signature.' });
    }

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;
    const orderEntity = req.body?.payload?.order?.entity;

    const razorpayPaymentId = paymentEntity?.id || null;
    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id || null;

    if ((event === 'payment.captured' || event === 'order.paid') && (razorpayOrderId || razorpayPaymentId)) {
      const existingOrder = await Order.findOne({
        $or: [
          ...(razorpayOrderId ? [{ razorpayOrderId }] : []),
          ...(razorpayPaymentId ? [{ razorpayPaymentId }] : [])
        ]
      });

      if (existingOrder) {
        if (existingOrder.paymentStatus !== 'paid') {
          existingOrder.paymentStatus = 'paid';
          existingOrder.paidAt = existingOrder.paidAt || new Date();
          if (razorpayPaymentId && !existingOrder.razorpayPaymentId) {
            existingOrder.razorpayPaymentId = razorpayPaymentId;
          }
          await existingOrder.save();
        }

        const isRazorpayTestMode = String(process.env.RAZORPAY_KEY_ID || '').trim().startsWith('rzp_test_');
        if (!existingOrder.shipment && !isRazorpayTestMode) {
          try {
            await createOrReconcileShipmentForOrder(existingOrder);
          } catch (shipmentErr) {
            console.warn('[Razorpay Webhook] Delhivery reconciliation warning:', shipmentErr.message);
          }
        }
      } else {
        // Customer paid via Razorpay but browser closed before POST /api/orders ran; alert admins
        const admins = await User.find({ role: 'admin' }).select('_id');
        const amountInr = paymentEntity?.amount ? (paymentEntity.amount / 100).toFixed(2) : 'unknown';
        for (const adminUser of admins) {
          await createNotification({
            userId: adminUser._id,
            type: 'general',
            title: 'Captured Payment Needs Order Review',
            message: `Razorpay payment ${razorpayPaymentId || ''} (Order ${razorpayOrderId || ''}, ₹${amountInr}) was captured without a completed checkout request.`
          });
        }
      }
    } else if (event === 'payment.failed' && razorpayOrderId) {
      await Order.updateOne(
        { razorpayOrderId, paymentStatus: 'pending' },
        { $set: { paymentStatus: 'failed' } }
      );
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('[Razorpay Webhook] Processing error:', error);
    res.status(500).json({ message: 'Webhook processing failed.' });
  }
};


module.exports = {
  createPaymentOrder,
  verifyPayment,
  createOrder,
  getMyOrders,
  getOrderById,
  trackGuestOrder,
  handleRazorpayWebhook
};