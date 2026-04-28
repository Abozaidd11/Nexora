/**
 * @fileoverview RBAC Middleware - Authorization Helpers
 * @module core/middleware/rbac
 */

const rbacService = require('../../modules/rbac/services/RBACService');
const { AuthError } = require('../errors');

/**
 * Check if user has specific role
 * @param {...string} roles - Required roles
 */
const requireRole = (...roles) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthError('Authentication required', 'AUTH_REQUIRED');
      }

      const hasRole = roles.includes(req.user.role);

      if (!hasRole) {
        throw new AuthError(
          'Insufficient permissions - role not authorized',
          'FORBIDDEN'
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Check if user has specific permission
 * @param {string} permissionName - Required permission
 */
const requirePermission = (permissionName) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthError('Authentication required', 'AUTH_REQUIRED');
      }

      // Get user's role (for now, single role)
      const roleNames = [req.user.role];

      // Check if user has the required permission
      const hasPermission = await rbacService.hasPermission(roleNames, permissionName);

      if (!hasPermission) {
        throw new AuthError(
          `Insufficient permissions - '${permissionName}' required`,
          'FORBIDDEN'
        );
      }

      // Attach permissions to request for potential use
      req.user.permissions = await rbacService.getUserPermissions(roleNames);

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Check if user has any of the specified permissions
 * @param {...string} permissions - Any of these permissions
 */
const requireAnyPermission = (...permissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthError('Authentication required', 'AUTH_REQUIRED');
      }

      const roleNames = [req.user.role];
      const userPermissions = await rbacService.getUserPermissions(roleNames);

      const hasAnyPermission = permissions.some(p => userPermissions.includes(p));

      if (!hasAnyPermission) {
        throw new AuthError(
          'Insufficient permissions',
          'FORBIDDEN'
        );
      }

      req.user.permissions = userPermissions;

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  requireRole,
  requirePermission,
  requireAnyPermission
};
