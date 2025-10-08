import express from 'express';
import swaggerUi from 'swagger-ui-express';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'User API',
      version: '1.0.0',
      description: 'API для управления пользователями',
    },
    servers: [{ url: 'http://localhost:3000' }],
  },
  apis: ['./routes/*.ts'],
};

export const setupSwagger = (app: express.Application) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerOptions));
};