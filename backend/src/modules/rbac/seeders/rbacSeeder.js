/**
 * @fileoverview RBAC Seeder - Initial Roles and Permissions
 * @module modules/rbac/seeders/rbacSeeder
 */
const logger = require('../../../core/utils/logger');

const Role = require('../models/Role');
const Permission = require('../models/Permission');

/**
 * Seed permissions
 */
const seedPermissions = async () => {
  const permissions = [
    // Product permissions
    { name: 'product:create', description: 'Create products', resource: 'product', action: 'create' },
    { name: 'product:read', description: 'View products', resource: 'product', action: 'read' },
    { name: 'product:update', description: 'Update products', resource: 'product', action: 'update' },
    { name: 'product:delete', description: 'Delete products', resource: 'product', action: 'delete' },
    { name: 'product:manage', description: 'Full product management', resource: 'product', action: 'manage' },
    
    // Category permissions
    { name: 'category:create', description: 'Create categories', resource: 'category', action: 'create' },
    { name: 'category:read', description: 'View categories', resource: 'category', action: 'read' },
    { name: 'category:update', description: 'Update categories', resource: 'category', action: 'update' },
    { name: 'category:delete', description: 'Delete categories', resource: 'category', action: 'delete' },
    
    // Cart permissions
    { name: 'cart:manage', description: 'Manage shopping cart', resource: 'cart', action: 'manage' },
    
    // Order permissions
    { name: 'order:create', description: 'Create orders', resource: 'order', action: 'create' },
    { name: 'order:read', description: 'View orders', resource: 'order', action: 'read' },
    { name: 'order:update', description: 'Update orders', resource: 'order', action: 'update' },
    { name: 'order:manage', description: 'Full order management', resource: 'order', action: 'manage' },
    
    // Analytics permissions
    { name: 'analytics:view', description: 'View analytics and reports', resource: 'analytics', action: 'view' },
    { name: 'analytics:manage', description: 'Manage analytics settings', resource: 'analytics', action: 'manage' },
    
    // User permissions
    { name: 'user:read', description: 'View users', resource: 'user', action: 'read' },
    { name: 'user:manage', description: 'Full user management', resource: 'user', action: 'manage' }
  ];

  for (const permData of permissions) {
    await Permission.findOneAndUpdate(
      { name: permData.name },
      { ...permData, isActive: true },
      { upsert: true, new: true }
    );
  }

  logger.info(`✅ Seeded ${permissions.length} permissions`);
};

/**
 * Seed roles
 */
const seedRoles = async () => {
  // Get all permissions
  const allPermissions = await Permission.find({ isActive: true });
  
  // Customer permissions (limited)
  const customerPermissions = await Permission.find({
    name: {
      $in: [
        'product:read',
        'category:read',
        'cart:manage',
        'order:create',
        'order:read'
      ]
    }
  });

  // Admin permissions (all)
  const adminPermissions = allPermissions;

  const roles = [
    {
      name: 'admin',
      description: 'Administrator with full system access',
      permissions: adminPermissions.map(p => p._id),
      isActive: true
    },
    {
      name: 'customer',
      description: 'Regular customer with shopping access',
      permissions: customerPermissions.map(p => p._id),
      isActive: true
    }
  ];

  for (const roleData of roles) {
    await Role.findOneAndUpdate(
      { name: roleData.name },
      roleData,
      { upsert: true, new: true }
    );
  }

  logger.info(`✅ Seeded ${roles.length} roles`);
};

/**
 * Main seeder function
 */
const seedRBAC = async () => {
  try {
    logger.info('🌱 Seeding RBAC data...');
    
    await seedPermissions();
    await seedRoles();
    
    logger.info('✅ RBAC seeding completed successfully');
  } catch (error) {
    logger.error('❌ RBAC seeding failed:', error);
    throw error;
  }
};

module.exports = { seedRBAC, seedPermissions, seedRoles };
