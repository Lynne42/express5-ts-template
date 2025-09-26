import type { Express } from 'express';
import express from 'express';
import cookieParser from 'cookie-parser';
import swaggerUi from "swagger-ui-express";
import { apiV1Router, generator } from './routes.js';

import { errorHandler } from "./middleware/error-handler.js";


export function buildApp(): Express {
  const app = express();

  // Middleware for JSON parsing.
  app.use(express.json());
  app.use(cookieParser());

  // Group routes under /api/v1.
  app.use('/api/v1', apiV1Router);

  // Global error handler middleware.
  app.use(errorHandler);

  // 生成 openapi 文档
  
  const openApiDoc = generator.generateDocument({
    openapi: "3.0.0",
    info: {
      title: "API",
      version: "1.0.0",
    },
    servers: [{ url: "http://localhost:3000" }],
  });

  // swagger-ui-express 可视化
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDoc));


  return app;
}
