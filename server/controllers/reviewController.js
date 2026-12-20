const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create a product review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
  try {
    const {
      productId,
      orderId,
      rating,
      comment = '',
    } = req.body;

    // Basic validation
    if (!productId || !orderId || !rating) {
      return res.status(400).json({
        message: 'Product, order and rating are required.',
      });
    }

    if (Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5.',
      });
    }

    // Check product exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: 'Product not found.',
      });
    }

    // Find customer's order
    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        message: 'Order not found.',
      });
    }

    // Reviews are only allowed after delivery
    if (order.orderStatus !== 'delivered') {
      return res.status(400).json({
        message:
          'You can review a product only after the order has been delivered.',
      });
    }

    // Make sure the customer actually purchased this product
    const purchasedItem = order.items.find(
      (item) =>
        item.product.toString() === productId.toString()
    );

    if (!purchasedItem) {
      return res.status(403).json({
        message:
          'You can only review products you purchased.',
      });
    }

    // Prevent duplicate review
    const existingReview = await Review.findOne({
      user: req.user._id,
      product: productId,
      order: orderId,
    });

    if (existingReview) {
      return res.status(400).json({
        message:
          'You have already reviewed this product from this order.',
      });
    }

    // Create review
    const review = await Review.create({
      user: req.user._id,
      userName: req.user.name,
      product: productId,
      order: orderId,
      rating: Number(rating),
      comment: comment.trim(),
      verifiedPurchase: true,
    });

    // Recalculate product rating
    const ratingStats = await Review.aggregate([
      {
        $match: {
          product: product._id,
        },
      },
      {
        $group: {
          _id: null,
          averageRating: {
            $avg: '$rating',
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    const stats = ratingStats[0] || {
      averageRating: 0,
      totalReviews: 0,
    };

    product.rating = Number(
      stats.averageRating.toFixed(1)
    );

    product.reviewsCount = stats.totalReviews;

    await product.save();

    const populatedReview = await Review.findById(
      review._id
    )
      .populate('user', 'name')
      .populate('product', 'name images');

    res.status(201).json(populatedReview);
  } catch (error) {
    console.error(
      'Create review error:',
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
    })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error(
      'Get product reviews error:',
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Update own review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = async (req, res) => {
  try {
    const { rating, comment = '' } = req.body;

    if (
      rating !== undefined &&
      (Number(rating) < 1 ||
        Number(rating) > 5)
    ) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5.',
      });
    }

    const review = await Review.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!review) {
      return res.status(404).json({
        message: 'Review not found.',
      });
    }

    if (rating !== undefined) {
      review.rating = Number(rating);
    }

    review.comment = comment.trim();

    await review.save();

    // Recalculate product rating
    const ratingStats = await Review.aggregate([
      {
        $match: {
          product: review.product,
        },
      },
      {
        $group: {
          _id: null,
          averageRating: {
            $avg: '$rating',
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    const stats = ratingStats[0] || {
      averageRating: 0,
      totalReviews: 0,
    };

    await Product.findByIdAndUpdate(
      review.product,
      {
        rating: Number(
          stats.averageRating.toFixed(1)
        ),
        reviewsCount: stats.totalReviews,
      }
    );

    const updatedReview = await Review.findById(
      review._id
    )
      .populate('user', 'name')
      .populate('product', 'name images');

    res.json(updatedReview);
  } catch (error) {
    console.error(
      'Update review error:',
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};

// @desc    Delete own review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!review) {
      return res.status(404).json({
        message: 'Review not found.',
      });
    }

    const productId = review.product;

    await review.deleteOne();

    // Recalculate product rating
    const ratingStats = await Review.aggregate([
      {
        $match: {
          product: productId,
        },
      },
      {
        $group: {
          _id: null,
          averageRating: {
            $avg: '$rating',
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    const stats = ratingStats[0] || {
      averageRating: 0,
      totalReviews: 0,
    };

    await Product.findByIdAndUpdate(
      productId,
      {
        rating: Number(
          stats.averageRating.toFixed(1)
        ),
        reviewsCount: stats.totalReviews,
      }
    );

    res.json({
      message: 'Review deleted successfully.',
    });
  } catch (error) {
    console.error(
      'Delete review error:',
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
};