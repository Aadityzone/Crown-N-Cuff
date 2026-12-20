const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const {
  validateCoupon,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
} = require('../controllers/couponController');
const { protect, admin } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/securityMiddleware');

const couponCheckLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many coupon checks. Please wait a few minutes.' }
});

router.post('/validate', couponCheckLimiter, validateCoupon);

router.use(protect, admin);
router.get('/', getCoupons);
router.post('/', createCoupon);
router.put('/:id', validateObjectId('id'), updateCoupon);
router.delete('/:id', validateObjectId('id'), deleteCoupon);

module.exports = router;
