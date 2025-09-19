import { Router } from 'express';
import type { Router as RouterType } from 'express';

import { authenticationMiddleware } from '@/middleware/authentication.js';

import { healthCheckRoutes } from '@/features/health-check/health-check-routes.js';
import { userProfileRoutes } from '@/features/user-profile/user-profile-routes.js';
import { userAuthenticationRoutes } from '@/features/user-authentication/user-authentication-routes.js';


export const apiV1Router: RouterType = Router();

apiV1Router.use(authenticationMiddleware);

apiV1Router.use('/health-check', healthCheckRoutes);
apiV1Router.use('/user', userProfileRoutes);
apiV1Router.use('/auth', userAuthenticationRoutes);