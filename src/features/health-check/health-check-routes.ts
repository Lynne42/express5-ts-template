import { Router } from 'express';
import type { Router as RouterType } from 'express';

import { asyncHandler } from '@/utils/async-handler.js';

import { healthCheckHandler } from './health-check-controller.js';

const router: RouterType = Router();

router.get('/', asyncHandler(healthCheckHandler));

export { router as healthCheckRoutes };