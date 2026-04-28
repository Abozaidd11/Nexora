const mongoose = require('mongoose');

/**
 * Order Model - Immutable Purchase Records
 * 
 * Key Features:
 * - Order items are SNAPSHOTS (no live references to products)
 * - Immutable after CONFIRMED status
 * - Strict state machine for lifecycle management
 * - Transaction-safe design
 */

const orderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  // Snapshot data - immutable copy at purchase time
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  adminOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  items: [orderItemSchema],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
    default: 'PENDING',
    index: true
  },
  paymentStatus: {
    type: String,
    enum: ['PENDING', 'PAID', 'FAILED'],
    default: 'PENDING',
    index: true
  },
  // Status change history for audit trail
  statusHistory: [{
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  cancelledAt: Date,
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancellationReason: String
}, {
  timestamps: true
});

// Compound indexes for common queries
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, status: 1 });

// Pre-save hook: Calculate totals
orderSchema.pre('save', function(next) {
  if (this.isModified('items')) {
    this.subtotal = this.items.reduce((sum, item) => sum + item.subtotal, 0);
    this.total = this.subtotal; // In future: add shipping, tax, discounts
  }
  next();
});

// Method: Check if order can be modified
orderSchema.methods.isModifiable = function() {
  return ['PENDING', 'CONFIRMED'].includes(this.status);
};

// Method: Check if order can be cancelled
orderSchema.methods.isCancellable = function() {
  return ['PENDING', 'CONFIRMED'].includes(this.status);
};

// Method: Add status to history
orderSchema.methods.addStatusHistory = function(status, userId) {
  this.statusHistory.push({
    status,
    timestamp: new Date(),
    updatedBy: userId
  });
};

// Static: Generate unique order number
orderSchema.statics.generateOrderNumber = function() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

// Static: Valid status transitions
orderSchema.statics.VALID_TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: []
};

// Static: Validate status transition
orderSchema.statics.canTransitionTo = function(currentStatus, newStatus) {
  const validTransitions = this.VALID_TRANSITIONS[currentStatus] || [];
  return validTransitions.includes(newStatus);
};

module.exports = mongoose.model('Order', orderSchema);
