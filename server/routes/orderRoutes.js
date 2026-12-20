const express = require('express');
const rateLimit = require('express-rate-limit');

const router = express.Router();

const {
  createPaymentOrder,
  verifyPayment,
  createOrder,
  getMyOrders,
  getOrderById,
  trackGuestOrder,
  handleRazorpayWebhook
} = require('../controllers/orderController');

const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/securityMiddleware');

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many payment attempts. Please wait a few minutes and try again.' }
});

// Public Razorpay server-to-server webhook (verified via X-Razorpay-Signature)
router.post('/webhook/razorpay', handleRazorpayWebhook);

// Public guest order lookup (Order ID + matching phone/email)
router.post('/track-guest', paymentLimiter, trackGuestOrder);

// Razorpay & Orders (supports logged-in users and guest checkout)
router.post('/create-payment', optionalProtect, paymentLimiter, createPaymentOrder);
router.post('/verify-payment', optionalProtect, paymentLimiter, verifyPayment);
router.post('/', optionalProtect, paymentLimiter, createOrder);

router.use(protect);
router.get('/', getMyOrders);
router.get('/:id', validateObjectId('id'), getOrderById);

module.exports = router;