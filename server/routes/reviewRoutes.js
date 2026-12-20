const express = require('express');

const router = express.Router();

const {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
} = require('../controllers/reviewController');

const { protect } = require('../middleware/authMiddleware');

// Public
router.get(
  '/product/:productId',
  getProductReviews
);

// Logged-in customers
router.post(
  '/',
  protect,
  createReview
);

router.put(
  '/:id',
  protect,
  updateReview
);

router.delete(
  '/:id',
  protect,
  deleteReview
);

module.exports = router;