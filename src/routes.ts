import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { OpenApiGeneratorV3, OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";

import { authenticationMiddleware } from '@/middleware/authentication.js';

import { healthCheckRoutes } from '@/features/health-check/health-check-routes.js';
import { userProfileRoutes, registry as userRegistry } from '@/features/user-profile/user-profile-routes.js';
import { userAuthenticationRoutes, registry as authRegistry } from '@/features/user-authentication/user-authentication-routes.js';

export const registry = new OpenAPIRegistry();


export const apiV1Router: RouterType = Router();

const generator = new OpenApiGeneratorV3([
  ...authRegistry.definitions,
  ...userRegistry.definitions,

]);

export { generator }

apiV1Router.use(authenticationMiddleware);

apiV1Router.use('/health-check', healthCheckRoutes);
apiV1Router.use('/users', userProfileRoutes);
apiV1Router.use('/auth', userAuthenticationRoutes);