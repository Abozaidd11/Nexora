/**
 * @fileoverview Product Model - Clean E-commerce Product
 * @module modules/products/models/Product
 */

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [3, 'Product name must be at least 3 characters'],
      maxlength: [200, 'Product name cannot exceed 200 characters'],
      index: true
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: function(value) {
          return value >= 0;
        },
        message: 'Price must be zero or positive'
      }
    },
    stock: {
      type: Number,
      required: [true, 'Product stock is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
      validate: {
        validator: function(value) {
          return Number.isInteger(value) && value >= 0;
        },
        message: 'Stock must be a non-negative integer'
      }
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
      index: true
    },
    brand: {
      type: String,
      trim: true,
      maxlength: [100, 'Brand cannot exceed 100 characters']
    },
    discount: {
      type: Number,
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100'],
      default: 0
    },
    finalPrice: {
      type: Number,
      min: [0, 'Final price cannot be negative']
    },
    images: [{
      url: { type: String, required: true },
      alt: { type: String },
      isMain: { type: Boolean, default: false }
    }],
    tags: [{
      type: String,
      trim: true,
      lowercase: true
    }],
    lowStockThreshold: {
      type: Number,
      min: 0,
      default: 10
    },
    status: {
      type: String,
      enum: ['active', 'draft', 'hidden'],
      default: 'active',
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 }
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
productSchema.index({ isActive: 1, category: 1 });
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ name: 'text', description: 'text' });

// Pre-save hook to generate slug and compute finalPrice
productSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  // Always recompute finalPrice
  const disc = this.discount || 0;
  this.finalPrice = parseFloat((this.price - (this.price * disc / 100)).toFixed(2));

  // Keep isActive in sync with status
  this.isActive = this.status === 'active';

  next();
});

// Instance method to check if product is in stock
productSchema.methods.isInStock = function() {
  return this.stock > 0;
};

// Instance method to safely object
productSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('Product', productSchema);
