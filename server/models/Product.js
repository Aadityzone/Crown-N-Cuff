const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, unique: true },
  brand: { type: String, required: true },
  category: { type: String, enum: ['watches', 'sunglasses', 'perfumes'], required: true },
  description: { type: String, required: true },
  price: { type: Number, required: false, default: null },
  discountPrice: { type: Number, default: null },
  images: [{ type: String, required: true }],
  stock: { type: Number, default: 0 },
  sku: { type: String, unique: true, required: true },
  rating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 },
  specifications: { type: Map, of: String, default: {} },
  weight: { type: Number, default: null }, // Weight in grams
  dimensions: {
    length: { type: Number, default: null }, // Length in cm
    width: { type: Number, default: null },  // Width in cm
    height: { type: Number, default: null }  // Height in cm
  },
  featured: { type: Boolean, default: false },
  isNewProduct: { type: Boolean, default: false }
}, {
  timestamps: true
});

// Generate slug on save
ProductSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // remove special characters
      .replace(/\s+/g, '-')     // replace spaces with hyphens
      .replace(/-+/g, '-');     // replace multiple hyphens with single hyphen
  }
  next();
});

ProductSchema.index({ category: 1, featured: -1, createdAt: -1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', ProductSchema);
