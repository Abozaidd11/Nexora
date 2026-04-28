/**
 * @fileoverview RBAC Service Unit Tests
 * @module tests/unit/rbac.service
 */

const RBACService = require('../../modules/rbac/services/RBACService');

describe('RBACService', () => {
  describe('hasPermission', () => {
    it('should return true if admin has permission', async () => {
      const hasPermission = await RBACService.hasPermission(['admin'], 'product:create');

      expect(hasPermission).toBe(true);
    });

    it('should return false if customer lacks permission', async () => {
      const hasPermission = await RBACService.hasPermission(['customer'], 'product:delete');

      expect(hasPermission).toBe(false);
    });

    it('should return true if customer has allowed permission', async () => {
      const hasPermission = await RBACService.hasPermission(['customer'], 'product:read');

      expect(hasPermission).toBe(true);
    });
  });

  describe('getUserPermissions', () => {
    it('should return all permissions for admin', async () => {
      const permissions = await RBACService.getUserPermissions(['admin']);

      expect(permissions).toContain('product:create');
      expect(permissions).toContain('product:delete');
      expect(permissions).toContain('order:update');
    });

    it('should return limited permissions for customer', async () => {
      const permissions = await RBACService.getUserPermissions(['customer']);

      expect(permissions).toContain('product:read');
      expect(permissions).toContain('order:create');
      expect(permissions).not.toContain('product:delete');
    });
  });
});
