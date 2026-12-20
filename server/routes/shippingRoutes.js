const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/securityMiddleware');
const {
  createShipment,
  retryShipment,
  schedulePickup,
  getShippingLabel,
  trackShipment,
  cancelShipment,
  getAllShipmentsAdmin,
  getEligibleUnshippedOrdersAdmin,
  handleDelhiveryWebhook
} = require('../controllers/shippingController');

// Public Webhook for Delhivery scan event callbacks (verified via DELHIVERY_WEBHOOK_SECRET)
router.post('/webhook/delhivery', handleDelhiveryWebhook);

// Shipping Label document (Admin protected)
router.get('/label/:orderId', protect, admin, validateObjectId('orderId'), getShippingLabel);

// Protected tracking endpoint (Customer who owns order or Admin)
router.get('/track/:orderId', protect, validateObjectId('orderId'), trackShipment);

// Admin-only management endpoints
router.get('/admin/shipments', protect, admin, getAllShipmentsAdmin);
router.get('/admin/eligible-orders', protect, admin, getEligibleUnshippedOrdersAdmin);
router.post('/create/:orderId', protect, admin, validateObjectId('orderId'), createShipment);
router.post('/retry/:orderId', protect, admin, validateObjectId('orderId'), retryShipment);
router.post('/schedule-pickup/:orderId', protect, admin, validateObjectId('orderId'), schedulePickup);
router.post('/cancel/:orderId', protect, admin, validateObjectId('orderId'), cancelShipment);

module.exports = router;
