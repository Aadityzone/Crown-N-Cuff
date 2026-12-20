const Coupon = require('../models/Coupon');
const Product = require('../models/Product');

/**
 * Validate a coupon against a net product subtotal and return discount details.
 */
const evaluateCouponForSubtotal = async (rawCode, subtotalAmount) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) {
    return null;
  }

  const coupon = await Coupon.findOne({ code });
  if (!coupon || !coupon.isActive) {
    const err = new Error('Invalid or inactive coupon code.');
    err.statusCode = 400;
    throw err;
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    const err = new Error('This coupon has expired.');
    err.statusCode = 400;
    throw err;
  }

  if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.usedCount >= coupon.usageLimit) {
    const err = new Error('This coupon has reached its usage limit.');
    err.statusCode = 400;
    throw err;
  }

  const minAmount = Number(coupon.minOrderAmount || 0);
  if (subtotalAmount < minAmount) {
    const err = new Error(`Minimum order amount of ₹${minAmount.toLocaleString('en-IN')} is required for code ${coupon.code}.`);
    err.statusCode = 400;
    throw err;
  }

  let couponDiscount = 0;
  if (coupon.discountType === 'percent') {
    couponDiscount = Math.round((subtotalAmount * Number(coupon.discountValue || 0)) / 100);
    if (coupon.maxDiscountAmount && Number(coupon.maxDiscountAmount) > 0) {
      couponDiscount = Math.min(couponDiscount, Number(coupon.maxDiscountAmount));
    }
  } else {
    couponDiscount = Math.round(Number(coupon.discountValue || 0));
  }

  // Keep net product subtotal at least ₹1
  couponDiscount = Math.max(0, Math.min(couponDiscount, Math.max(0, subtotalAmount - 1)));

  return {
    coupon,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    couponDiscount,
    description: coupon.description || ''
  };
};

// @desc    Validate coupon code for checkout/cart
// @route   POST /api/coupons/validate
// @access  Public
const validateCoupon = async (req, res) => {
  try {
    const { code, items, subtotal } = req.body || {};
    if (!code || !String(code).trim()) {
      return res.status(400).json({ message: 'Please enter a coupon code.' });
    }

    let computedSubtotal = Number(subtotal || 0);

    // Recompute authoritative subtotal from DB when items are passed
    if (Array.isArray(items) && items.length > 0) {
      const productIds = items
        .map((item) => item?.product?._id || item?.product)
        .filter(Boolean);
      const products = await Product.find({ _id: { $in: productIds } });
      const productMap = new Map(products.map((p) => [p._id.toString(), p]));

      computedSubtotal = 0;
      for (const item of items) {
        const pid = String(item?.product?._id || item?.product || '');
        const prod = productMap.get(pid);
        const qty = Math.max(1, Number(item?.quantity) || 1);
        if (prod) {
          computedSubtotal += Number(prod.discountPrice || prod.price || 0) * qty;
        }
      }
    }

    const result = await evaluateCouponForSubtotal(code, computedSubtotal);
    return res.status(200).json({
      valid: true,
      code: result.code,
      discountType: result.discountType,
      discountValue: result.discountValue,
      couponDiscount: result.couponDiscount,
      description: result.description
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      message: err.message || 'Unable to validate coupon.'
    });
  }
};

// @desc    List all coupons (Admin)
// @route   GET /api/coupons
// @access  Private/Admin
const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Create a new coupon (Admin)
// @route   POST /api/coupons
// @access  Private/Admin
const createCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discountType = 'percent',
      discountValue,
      minOrderAmount = 0,
      maxDiscountAmount = null,
      usageLimit = null,
      expiresAt = null,
      isActive = true
    } = req.body || {};

    const cleanCode = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!cleanCode || cleanCode.length < 3) {
      return res.status(400).json({ message: 'Coupon code must be at least 3 alphanumeric characters.' });
    }

    const numericValue = Number(discountValue);
    if (!Number.isFinite(numericValue) || numericValue < 1) {
      return res.status(400).json({ message: 'Discount value must be at least 1.' });
    }
    if (discountType === 'percent' && numericValue > 90) {
      return res.status(400).json({ message: 'Percentage discount cannot exceed 90%.' });
    }

    const exists = await Coupon.findOne({ code: cleanCode });
    if (exists) {
      return res.status(400).json({ message: `Coupon ${cleanCode} already exists.` });
    }

    const coupon = await Coupon.create({
      code: cleanCode,
      description: String(description || '').trim(),
      discountType,
      discountValue: numericValue,
      minOrderAmount: Math.max(0, Number(minOrderAmount) || 0),
      maxDiscountAmount: maxDiscountAmount ? Math.max(1, Number(maxDiscountAmount)) : null,
      usageLimit: usageLimit ? Math.max(1, Number(usageLimit)) : null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      isActive: Boolean(isActive)
    });

    res.status(201).json(coupon);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// @desc    Update coupon (Admin)
// @route   PUT /api/coupons/:id
// @access  Private/Admin
const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    const { isActive, description, minOrderAmount, maxDiscountAmount, usageLimit, expiresAt } = req.body || {};
    if (typeof isActive === 'boolean') coupon.isActive = isActive;
    if (typeof description === 'string') coupon.description = description.trim();
    if (minOrderAmount !== undefined) coupon.minOrderAmount = Math.max(0, Number(minOrderAmount) || 0);
    if (maxDiscountAmount !== undefined) coupon.maxDiscountAmount = maxDiscountAmount ? Number(maxDiscountAmount) : null;
    if (usageLimit !== undefined) coupon.usageLimit = usageLimit ? Number(usageLimit) : null;
    if (expiresAt !== undefined) coupon.expiresAt = expiresAt ? new Date(expiresAt) : null;

    const updated = await coupon.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// @desc    Delete coupon (Admin)
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  evaluateCouponForSubtotal,
  validateCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
};
