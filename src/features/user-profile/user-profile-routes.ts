import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { z } from 'zod';

import { asyncHandler } from '@/utils/async-handler.js';

import { createUserHandler } from './user-profile-controller.js';

import { validateBody } from '@/middleware/validate.js';

const router: RouterType = Router();

const createUserSchema = z.object({
    email: z.string().min(1, 'email is required'),
    name: z.string().min(1, 'name is required'),
    password: z.string().min(6, 'password must be at least 6 characters long'),
});

router.post('/', validateBody(createUserSchema), asyncHandler(createUserHandler));

export { router as userProfileRoutes };