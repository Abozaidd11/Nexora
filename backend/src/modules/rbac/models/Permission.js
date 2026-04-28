/**
 * @fileoverview Permission Model - Clean RBAC System
 * @module modules/rbac/models/Permission
 */

const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    resource: {
      type: String,
      required: true,
      enum: ['product', 'category', 'cart', 'order', 'user', 'analytics'],
      index: true
    },
    action: {
      type: String,
      required: true,
      enum: ['create', 'read', 'update', 'delete', 'manage', 'view'],
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index for resource-based queries
permissionSchema.index({ resource: 1, action: 1 });
permissionSchema.index({ isActive: 1, name: 1 });

// Static method to find by resource and action
permissionSchema.statics.findByResourceAction = function(resource, action) {
  return this.findOne({ resource, action, isActive: true });
};

module.exports = mongoose.model('Permission', permissionSchema);
