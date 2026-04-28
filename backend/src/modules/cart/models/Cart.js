/**
 * @fileoverview Cart Model
 * @module modules/cart/models/Cart
 */

const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    validate: {
      validator: function(value) {
        return Number.isInteger(value) && value > 0;
      },
      message: 'Quantity must be a positive integer'
    }
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  }
}, { _id: false });

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    items: [cartItemSchema],
    totalAmount: {
      type: Number,
      default: 0,
      min: [0, 'Total amount cannot be negative']
    }
  },
  {
    timestamps: true
  }
);

// Normalize line-item product ref (ObjectId or populated product document)
function lineItemProductId(ref) {
  if (!ref) return '';
  if (typeof ref === 'object' && ref._id) return String(ref._id);
  return String(ref);
}

// Calculate total amount before saving
cartSchema.pre('save', function(next) {
  this.totalAmount = this.items.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);
  next();
});

// Instance method to add item
cartSchema.methods.addItem = function(productId, quantity, price) {
  const pid = String(productId);
  const existingItemIndex = this.items.findIndex(
    (item) => lineItemProductId(item.product) === pid
  );

  if (existingItemIndex > -1) {
    this.items[existingItemIndex].quantity += quantity;
  } else {
    this.items.push({ product: productId, quantity, price });
  }
};

// Instance method to remove item
cartSchema.methods.removeItem = function(productId) {
  const pid = String(productId);
  this.items = this.items.filter(
    (item) => lineItemProductId(item.product) !== pid
  );
};

// Instance method to update quantity
cartSchema.methods.updateQuantity = function(productId, quantity) {
  const pid = String(productId);
  const item = this.items.find(
    (item) => lineItemProductId(item.product) === pid
  );

  if (item) {
    item.quantity = quantity;
  }
};

// Instance method to clear cart
cartSchema.methods.clearCart = function() {
  this.items = [];
  this.totalAmount = 0;
};

module.exports = mongoose.model('Cart', cartSchema);
