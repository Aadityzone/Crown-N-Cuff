const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getAllCustomers,
  getAuditLogs
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/securityMiddleware');

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many admin requests. Please try again later.' }
});

router.use(adminLimiter);
router.use(protect);
router.use(admin); // All admin routes require protect + admin check

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id', validateObjectId('id'), updateOrderStatus);
router.get('/customers', getAllCustomers);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
