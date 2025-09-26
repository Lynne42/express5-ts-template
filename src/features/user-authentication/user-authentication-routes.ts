import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { z } from 'zod';

import { asyncHandler } from '@/utils/async-handler.js';

import { loginHandler, registerHandler, refreshTokenHandler } from './user-authentication-controller.js';

import { validateBody } from '@/middleware/validate.js';

import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { ResponsesConf } from '@/utils/api-error.js';

export const registry = new OpenAPIRegistry();

// registry.register("user", respnoseUserSchema);


const router: RouterType = Router();


const loginSchema = z.object({
    email: z.email().min(1, 'email is required').openapi({ example: 'admin@qq.com'}),
    password: z.string().min(6, 'password must be at least 6 characters long').openapi({example: 'admin123456'}),
});

const refreshTokenSchema = z.object({
    refresh_token: z.string().min(1, 'refresh_token is required'),
});

registry.registerComponent(
  'securitySchemes',
  'bearerAuth',
  {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
  }
);

registry.registerPath({
    tags: ['Auth'],
    method: 'post',
    path: '/api/v1/auth/login',
    description: '登录',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: loginSchema
                }
            }
        }
    },
    responses: {
        ...ResponsesConf,
        200: {
            description: "OK",
            content: {
                "application/json": {
                    schema: z.object({
                        access_token: z.string().openapi({ example: '' }),
                        refresh_token: z.string().openapi({ example: '' }),
                    })
                }
            }
        }
    },
})
router.post('/login', validateBody(loginSchema), asyncHandler(loginHandler));


registry.registerPath({
    tags: ['Auth'],
    method: 'post',
    path: '/api/v1/auth/register',
    description: '注册',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: loginSchema
                }
            }
        }
    },
    responses: ResponsesConf,
})
router.post('/register', validateBody(loginSchema), asyncHandler(registerHandler));

registry.registerPath({
    tags: ['Auth'],
    method: 'post',
    path: '/api/v1/auth/refresh-token',
    description: '刷新token',
    request: {
        body: {
            content: {
                'application/json': {
                    schema: refreshTokenSchema
                }
            }
        }
    },
    responses: {
        ...ResponsesConf,
        200: {
            description: "OK",
            content: {
                "application/json": {
                    schema: z.object({
                        access_token: z.string().openapi({ example: '' }),
                    })
                }
            }
        }
    },
})
router.post('/refresh-token', validateBody(refreshTokenSchema), asyncHandler(refreshTokenHandler));

export { router as userAuthenticationRoutes };