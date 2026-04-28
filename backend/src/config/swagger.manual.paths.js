/**
 * OpenAPI 3 paths merged into Swagger UI (bonus: documented API surface).
 * JSDoc in routes may add more; these guarantee core operations appear in /api/docs.
 */

const securityBearer = [{ bearerAuth: [] }];

module.exports = {
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Overall system health',
        responses: {
          200: { description: 'Healthy' },
          503: { description: 'Degraded' },
        },
      },
    },
    '/health/db': {
      get: {
        tags: ['Health'],
        summary: 'MongoDB health',
        responses: { 200: { description: 'OK' }, 503: { description: 'Unhealthy' } },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register customer',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'confirmPassword'],
                properties: {
                  name: { type: 'string', minLength: 2 },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  confirmPassword: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Created' },
          400: { description: 'Validation / duplicate' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Tokens + user' }, 401: { description: 'Invalid credentials' } },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token (refreshToken cookie)',
        responses: { 200: { description: 'New tokens' }, 401: { description: 'Invalid refresh' } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout',
        security: securityBearer,
        responses: { 200: { description: 'Logged out' } },
      },
    },
    '/auth/verify-email': {
      post: {
        tags: ['Auth'],
        summary: 'Verify email token',
        requestBody: {
          content: {
            'application/json': {
              schema: { type: 'object', properties: { token: { type: 'string' } } },
            },
          },
        },
        responses: { 200: { description: 'Verified' }, 401: { description: 'Invalid token' } },
      },
    },
    '/users/profile': {
      get: {
        tags: ['Users'],
        summary: 'Current user profile',
        security: securityBearer,
        responses: { 200: { description: 'User object' } },
      },
      put: {
        tags: ['Users'],
        summary: 'Update profile',
        security: securityBearer,
        responses: { 200: { description: 'Updated' } },
      },
    },
    '/products': {
      get: {
        tags: ['Products'],
        summary: 'List products (public)',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'minPrice', in: 'query', schema: { type: 'number' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number' } },
        ],
        responses: { 200: { description: 'Paginated products' } },
      },
      post: {
        tags: ['Products'],
        summary: 'Create product (permission: product:create)',
        security: securityBearer,
        responses: { 201: { description: 'Created' }, 403: { description: 'Forbidden' } },
      },
    },
    '/products/search': {
      get: {
        tags: ['Products'],
        summary: 'Search products',
        parameters: [{ name: 'q', in: 'query', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Results' } },
      },
    },
    '/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Product by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Product' }, 404: { description: 'Not found' } },
      },
      put: {
        tags: ['Products'],
        summary: 'Update product',
        security: securityBearer,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated' } },
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete product',
        security: securityBearer,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Deleted' } },
      },
    },
    '/categories': {
      get: {
        tags: ['Categories'],
        summary: 'List categories',
        responses: { 200: { description: 'Categories' } },
      },
      post: {
        tags: ['Categories'],
        summary: 'Create category',
        security: securityBearer,
        responses: { 201: { description: 'Created' } },
      },
    },
    '/categories/hierarchy': {
      get: {
        tags: ['Categories'],
        summary: 'Category tree',
        responses: { 200: { description: 'Hierarchy' } },
      },
    },
    '/categories/{id}': {
      get: {
        tags: ['Categories'],
        summary: 'Category by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Category' } },
      },
    },
    '/cart': {
      get: {
        tags: ['Cart'],
        summary: 'Get cart',
        security: securityBearer,
        responses: { 200: { description: 'Cart document' } },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Clear cart',
        security: securityBearer,
        responses: { 200: { description: 'Empty cart' } },
      },
    },
    '/cart/items': {
      post: {
        tags: ['Cart'],
        summary: 'Add line item',
        security: securityBearer,
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId', 'quantity'],
                properties: {
                  productId: { type: 'string' },
                  quantity: { type: 'integer', minimum: 1 },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Updated cart' } },
      },
    },
    '/cart/items/{productId}': {
      put: {
        tags: ['Cart'],
        summary: 'Update quantity',
        security: securityBearer,
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Updated' } },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Remove line',
        security: securityBearer,
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Removed' } },
      },
    },
    '/orders': {
      post: {
        tags: ['Orders'],
        summary: 'Create order from body (customer)',
        security: securityBearer,
        responses: { 201: { description: 'Order placed' }, 403: { description: 'Admin forbidden' } },
      },
      get: {
        tags: ['Orders'],
        summary: 'List all orders (admin: order:manage)',
        security: securityBearer,
        responses: { 200: { description: 'Paginated orders' } },
      },
    },
    '/orders/checkout': {
      post: {
        tags: ['Orders'],
        summary: 'Checkout server cart',
        security: securityBearer,
        responses: { 201: { description: 'Order created' } },
      },
    },
    '/orders/my-orders': {
      get: {
        tags: ['Orders'],
        summary: 'My orders',
        security: securityBearer,
        responses: { 200: { description: 'Paginated' } },
      },
    },
    '/orders/{id}': {
      get: {
        tags: ['Orders'],
        summary: 'Order by ID',
        security: securityBearer,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Order' } },
      },
    },
    '/orders/{id}/status': {
      patch: {
        tags: ['Orders'],
        summary: 'Update status (order:update)',
        security: securityBearer,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: { type: 'object', required: ['status'], properties: { status: { type: 'string' } } },
            },
          },
        },
        responses: { 200: { description: 'Updated' } },
      },
    },
    '/orders/{id}/cancel': {
      post: {
        tags: ['Orders'],
        summary: 'Cancel order',
        security: securityBearer,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Cancelled' } },
      },
    },
    '/reviews': {
      post: {
        tags: ['Reviews'],
        summary: 'Submit review',
        security: securityBearer,
        responses: { 201: { description: 'Created' } },
      },
    },
    '/reviews/product/{productId}': {
      get: {
        tags: ['Reviews'],
        summary: 'Reviews for product',
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'List' } },
      },
    },
    '/analytics/dashboard': {
      get: {
        tags: ['Analytics'],
        summary: 'Dashboard metrics',
        security: securityBearer,
        responses: { 200: { description: 'Analytics data' } },
      },
    },
    '/admin/upload': {
      post: {
        tags: ['Admin'],
        summary: 'Upload product image (multipart field: image)',
        security: securityBearer,
        requestBody: {
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: { image: { type: 'string', format: 'binary' } },
              },
            },
          },
        },
        responses: { 200: { description: 'URL returned' }, 400: { description: 'No file' } },
      },
    },
    '/admin/products': {
      get: {
        tags: ['Admin'],
        summary: 'Admin product list',
        security: securityBearer,
        responses: { 200: { description: 'Products' } },
      },
    },
    '/admin/orders': {
      get: {
        tags: ['Admin'],
        summary: 'All orders',
        security: securityBearer,
        responses: { 200: { description: 'Orders' } },
      },
    },
    '/admin/users': {
      get: {
        tags: ['Admin'],
        summary: 'List users',
        security: securityBearer,
        responses: { 200: { description: 'Users' } },
      },
    },
    '/admin/reviews': {
      get: {
        tags: ['Admin'],
        summary: 'All reviews',
        security: securityBearer,
        responses: { 200: { description: 'Reviews' } },
      },
    },
  },
  tags: [
    { name: 'Health', description: 'Monitoring' },
    { name: 'Auth', description: 'Authentication' },
    { name: 'Users', description: 'Profile' },
    { name: 'Products', description: 'Catalog' },
    { name: 'Categories', description: 'Taxonomy' },
    { name: 'Cart', description: 'Shopping cart' },
    { name: 'Orders', description: 'Orders' },
    { name: 'Reviews', description: 'Reviews' },
    { name: 'Analytics', description: 'Admin analytics' },
    { name: 'Admin', description: 'Admin-only routes' },
  ],
};
