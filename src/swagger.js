const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'QG-HBO可视化大屏API文档',
      version: '1.0.0',
      description: '量子硬件监控与优化系统API文档'
    },
    servers: [
      {
        url: 'http://localhost:3003',
        description: '开发服务器'
      },
      {
        url: 'https://api.qghbo.example.com',
        description: '生产服务器'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

const specs = swaggerJsdoc(options);

module.exports = (app) => {
  app.use('/api-docs', 
    swaggerUi.serve,
    swaggerUi.setup(specs, {
      explorer: true,
      customSiteTitle: 'QG-HBO API文档'
    })
  );
};