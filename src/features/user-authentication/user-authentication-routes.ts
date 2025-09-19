import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { z } from 'zod';

import { asyncHandler } from '@/utils/async-handler.js';

import { loginHandler, registerHandler, refreshTokenHandler } from './user-authentication-controller.js';

import { validateBody } from '@/middleware/validate.js';

const router: RouterType = Router();

const loginSchema = z.object({
    email: z.string().min(1, 'email is required'),
    password: z.string().min(6, 'password must be at least 6 characters long'),
});

const refreshTokenSchema = z.object({
    refresh_token: z.string().min(1, 'refresh_token is required'),
});

router.post('/login', validateBody(loginSchema), asyncHandler(loginHandler));
router.post('/register', validateBody(loginSchema), asyncHandler(registerHandler));
router.post('/refresh-token', validateBody(refreshTokenSchema), asyncHandler(refreshTokenHandler));

export { router as userAuthenticationRoutes };