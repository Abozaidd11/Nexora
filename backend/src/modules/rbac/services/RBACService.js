/**
 * @fileoverview RBAC Service - Business Logic for Roles and Permissions
 * @module modules/rbac/services/RBACService
 */

const Role = require('../models/Role');
const Permission = require('../models/Permission');
const { NotFoundError, ValidationError } = require('../../../core/errors');

class RBACService {
  /**
   * Get user permissions by role names
   * @param {Array<string>} roleNames - Array of role names
   * @returns {Promise<Array<string>>} Array of permission names
   */
  async getUserPermissions(roleNames) {
    if (!roleNames || roleNames.length === 0) {
      return [];
    }

    const roles = await Role.find({
      name: { $in: roleNames },
      isActive: true
    }).populate({
      path: 'permissions',
      match: { isActive: true }
    });

    const permissionSet = new Set();
    
    roles.forEach(role => {
      role.permissions.forEach(permission => {
        permissionSet.add(permission.name);
      });
    });

    return Array.from(permissionSet);
  }

  /**
   * Check if user has specific permission
   * @param {Array<string>} roleNames - Array of role names
   * @param {string} permissionName - Permission to check
   * @returns {Promise<boolean>} True if user has permission
   */
  async hasPermission(roleNames, permissionName) {
    const permissions = await this.getUserPermissions(roleNames);
    return permissions.includes(permissionName);
  }

  /**
   * Assign permission to role
   * @param {string} roleName - Role name
   * @param {string} permissionName - Permission name
   */
  async assignPermissionToRole(roleName, permissionName) {
    const role = await Role.findOne({ name: roleName });
    if (!role) {
      throw new NotFoundError('Role');
    }

    const permission = await Permission.findOne({ name: permissionName });
    if (!permission) {
      throw new NotFoundError('Permission');
    }

    if (!role.permissions.includes(permission._id)) {
      role.permissions.push(permission._id);
      await role.save();
    }

    return role;
  }

  /**
   * Remove permission from role
   * @param {string} roleName - Role name
   * @param {string} permissionName - Permission name
   */
  async removePermissionFromRole(roleName, permissionName) {
    const role = await Role.findOne({ name: roleName });
    if (!role) {
      throw new NotFoundError('Role');
    }

    const permission = await Permission.findOne({ name: permissionName });
    if (!permission) {
      throw new NotFoundError('Permission');
    }

    role.permissions = role.permissions.filter(
      p => p.toString() !== permission._id.toString()
    );
    await role.save();

    return role;
  }

  /**
   * Get all roles with permissions
   * @returns {Promise<Array>} Array of roles
   */
  async getAllRoles() {
    return Role.find({ isActive: true }).populate('permissions');
  }

  /**
   * Get all permissions
   * @returns {Promise<Array>} Array of permissions
   */
  async getAllPermissions() {
    return Permission.find({ isActive: true });
  }
}

module.exports = new RBACService();
