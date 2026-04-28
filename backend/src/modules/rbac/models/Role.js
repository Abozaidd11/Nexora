/**
 * @fileoverview Role Model - Clean RBAC System
 * @module modules/rbac/models/Role
 */

const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      enum: ['admin', 'customer'],
      index: true
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    permissions: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Permission'
    }],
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

// Index for active role lookups
roleSchema.index({ isActive: 1, name: 1 });

// Instance method to check if role has specific permission
roleSchema.methods.hasPermission = async function(permissionName) {
  await this.populate('permissions');
  return this.permissions.some(p => p.name === permissionName && p.isActive);
};

// Instance method to get active permissions
roleSchema.methods.getActivePermissions = async function() {
  await this.populate('permissions');
  return this.permissions.filter(p => p.isActive).map(p => p.name);
};

module.exports = mongoose.model('Role', roleSchema);
