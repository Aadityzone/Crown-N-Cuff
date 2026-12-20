const Product = require('../models/Product');
const Review = require('../models/Review');
const { recordAuditLog } = require('../utils/auditLogger');

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 200);
    const skip = (page - 1) * limit;

    const query = {};

    if (req.query.search && typeof req.query.search === 'string') {
      const searchRegex = new RegExp(escapeRegex(req.query.search.trim().slice(0, 100)), 'i');

      query.$or = [
        { name: searchRegex },
        { brand: searchRegex },
        { category: searchRegex },
        { description: searchRegex }
      ];
    }

    if (req.query.category && typeof req.query.category === 'string') {
      query.category = req.query.category.toLowerCase();
    }

    if (req.query.brand && typeof req.query.brand === 'string') {
      query.brand = {
        $regex: new RegExp(`^${escapeRegex(req.query.brand.trim().slice(0, 100))}$`, 'i')
      };
    }

    if (req.query.rating) {
      query.rating = {
        $gte: parseFloat(req.query.rating)
      };
    }

    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};

      if (req.query.minPrice) {
        query.price.$gte = parseFloat(req.query.minPrice);
      }

      if (req.query.maxPrice) {
        query.price.$lte = parseFloat(req.query.maxPrice);
      }
    }

    if (req.query.inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    let sortObj = { createdAt: -1 };

    switch (req.query.sort) {
      case 'price-asc':
        sortObj = { price: 1 };
        break;

      case 'price-desc':
        sortObj = { price: -1 };
        break;

      case 'newest':
        sortObj = { createdAt: -1 };
        break;

      case 'rating':
        sortObj = { rating: -1 };
        break;

      case 'popular':
        sortObj = { reviewsCount: -1 };
        break;

      case 'featured':
        sortObj = {
          featured: -1,
          createdAt: -1
        };
        break;

      default:
        sortObj = { createdAt: -1 };
    }

    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean();

    res.json({
      products,
      page,
      pages: Math.ceil(total / limit),
      total
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// @desc    Get product by ID or slug
// @route   GET /api/products/:slugOrId
// @access  Public
const getProductByIdOrSlug = async (req, res) => {
  try {
    const { slugOrId } = req.params;

    let product;

    if (/^[0-9a-fA-F]{24}$/.test(slugOrId)) {
      product = await Product.findById(slugOrId);
    } else {
      product = await Product.findOne({
        slug: slugOrId
      });
    }

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    const reviews = await Review.find({
      product: product._id
    })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json({
      ...product.toObject(),
      reviewsList: reviews
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      description,
      price,
      discountPrice,
      stock,
      sku,
      images,
      specifications,
      featured,
      isNewProduct
    } = req.body;

    const productExists = await Product.findOne({
      sku
    });

    if (productExists) {
      return res.status(400).json({
        message: 'Product with this SKU already exists'
      });
    }

    const product = new Product({
      name,
      brand,
      category,
      description,
      price: price === '' || price === undefined || price === null ? null : Number(price),
      discountPrice:
        discountPrice === '' || discountPrice === undefined || discountPrice === null
          ? null
          : Number(discountPrice),
      stock: Number(stock),
      sku,
      images,
      specifications,
      featured: Boolean(featured),
      isNewProduct: Boolean(isNewProduct)
    });

    const createdProduct = await product.save();

    await recordAuditLog({
      req,
      action: 'product_created',
      targetType: 'Product',
      targetId: createdProduct._id,
      details: { sku: createdProduct.sku, name: createdProduct.name, price: createdProduct.price }
    });

    res.status(201).json(createdProduct);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    if (req.body.name !== undefined) {
      product.name = req.body.name;
    }

    if (req.body.brand !== undefined) {
      product.brand = req.body.brand;
    }

    if (req.body.category !== undefined) {
      product.category = req.body.category;
    }

    if (req.body.description !== undefined) {
      product.description = req.body.description;
    }

    if (req.body.price !== undefined) {
      product.price = req.body.price === '' || req.body.price === null ? null : Number(req.body.price);
    }

    if (req.body.discountPrice !== undefined) {
      product.discountPrice =
        req.body.discountPrice === '' || req.body.discountPrice === null
          ? null
          : Number(req.body.discountPrice);
    }

    if (req.body.stock !== undefined) {
      product.stock = Number(req.body.stock);
    }

    if (req.body.sku !== undefined) {
      product.sku = req.body.sku;
    }

    if (req.body.images !== undefined) {
      product.images = req.body.images;
    }

    if (req.body.specifications !== undefined) {
      product.specifications = req.body.specifications;
    }

    if (req.body.featured !== undefined) {
      product.featured = req.body.featured;
    }

    if (req.body.isNewProduct !== undefined) {
      product.isNewProduct = req.body.isNewProduct;
    }

    const previousPrice = product.price;
    const previousDiscount = product.discountPrice;

    const updatedProduct = await product.save();

    await recordAuditLog({
      req,
      action: 'product_updated',
      targetType: 'Product',
      targetId: updatedProduct._id,
      details: {
        sku: updatedProduct.sku,
        previousPrice,
        newPrice: updatedProduct.price,
        previousDiscount,
        newDiscount: updatedProduct.discountPrice,
        stock: updatedProduct.stock
      }
    });

    res.json(updatedProduct);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    await Product.deleteOne({
      _id: product._id
    });

    await recordAuditLog({
      req,
      action: 'product_deleted',
      targetType: 'Product',
      targetId: product._id,
      details: { sku: product.sku, name: product.name }
    });

    res.json({
      message: 'Product removed'
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// @desc    Get categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: {
            $sum: 1
          }
        }
      }
    ]);

    res.json(stats);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// @desc    Create product review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = async (req, res) => {
  try {
    const {
      rating,
      comment
    } = req.body;

    const product = await Product.findById(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    const alreadyReviewed = await Review.findOne({
      user: req.user._id,
      product: product._id
    });

    if (alreadyReviewed) {
      return res.status(400).json({
        message: 'Product already reviewed by you'
      });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        message: 'Rating must be between 1 and 5.'
      });
    }

    const review = new Review({
      user: req.user._id,
      userName: req.user.name,
      product: product._id,
      rating: Math.round(numericRating),
      comment: typeof comment === 'string' ? comment.trim().slice(0, 1000) : ''
    });

    await review.save();

    const reviews = await Review.find({
      product: product._id
    });

    product.reviewsCount = reviews.length;

    product.rating =
      reviews.reduce(
        (sum, item) => sum + item.rating,
        0
      ) / reviews.length;

    await product.save();

    res.status(201).json({
      message: 'Review added successfully',
      review
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


module.exports = {
  getProducts,
  getProductByIdOrSlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createProductReview
};