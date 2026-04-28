const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const manualPaths = require('./swagger.manual.paths');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Nexora Commerce API',
      version: '1.0.0',
      description: 'API documentation for Nexora Commerce backend',
    },
    servers: [
      {
        url: process.env.API_BASE_URL || 'http://localhost:5000/api',
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: [
    path.join(__dirname, '../routes/*.js'),
    path.join(__dirname, '../modules/**/controllers/*.js'),
  ],
};

const swaggerSpec = swaggerJsdoc(options);

// Merge manually documented paths (bonus / complete Swagger coverage)
swaggerSpec.paths = {
  ...(swaggerSpec.paths || {}),
  ...(manualPaths.paths || {}),
};
if (manualPaths.tags?.length) {
  const existing = swaggerSpec.tags || [];
  const byName = new Set(existing.map((t) => t.name));
  manualPaths.tags.forEach((t) => {
    if (!byName.has(t.name)) {
      existing.push(t);
      byName.add(t.name);
    }
  });
  swaggerSpec.tags = existing;
}

module.exports = swaggerSpec;
