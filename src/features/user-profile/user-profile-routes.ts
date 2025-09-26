import { Router } from 'express';
import type { Router as RouterType } from 'express';
import { z } from 'zod';

import { asyncHandler } from '@/utils/async-handler.js';
import { ResponsesConf } from '@/utils/api-error.js';

import {
    createUserHandler,
    createManyUsersHandler,
    deleteUserByIdHandler,
    deleteManyUsersByIdsHandler,
    getUserByIdHandler,
    getUsersHandler,
    updateUserByIdHandler,
} from './user-profile-controller.js';

import { validateBody, validateParams } from '@/middleware/validate.js';
import {
    createUserSchema,
    batchCreateUserSchema,
    deleteUserSchema,
    searchUsersSchema,
    updateUsersSchema,
    respnoseUserSchema,
} from './user-profile-schema.js';

import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";

export const registry = new OpenAPIRegistry();

const router: RouterType = Router();


// 创建用户
registry.registerPath({
    tags: ['User'],
    method: "post",
    path: "/api/v1/users/create",
    description: "创建一个用户",
    security: [{ bearerAuth: [] }],
    request: {
        body: {
            content: {
                "application/json": {
                    schema: createUserSchema,
                },
            },
        },
    },
    responses: {
        ...ResponsesConf,
        200: {
            description: 'OK',
            content: {
                "application/json": {
                    schema: respnoseUserSchema
                }
            }
        }
    },
});
router.post('/create', validateBody(createUserSchema), asyncHandler(createUserHandler));

// 批量创建用户
registry.registerPath({
    tags: ['User'],
    method: 'post',
    path: '/api/v1/users/create-batch',
    description: '批量创建用户',
    request: {
        body: {
            content: {
                "application/json": {
                    schema: batchCreateUserSchema,
                }
            }
        }
    },
    responses: {
        ...ResponsesConf,
        200: {
            description: 'OK',
            content: {
                "application/json": {
                    schema: z.object({
                        count: z.number().openapi({ example: 20 })
                    })
                }
            }
        }
    },
})
router.post('/create-batch', validateBody(batchCreateUserSchema), asyncHandler(createManyUsersHandler));

// 根据id获取用户信息
registry.registerPath({
    tags: ['User'],
    method: 'get',
    path: '/api/v1/users/{id}',
    description: '根据id获取用户信息',
    responses: {
        ...ResponsesConf,
        200: {
            description: 'OK',
            content: {
                "application/json": {
                    schema: respnoseUserSchema
                }
            }
        }
    },
})
router.get('/:id', validateParams(deleteUserSchema), asyncHandler(getUserByIdHandler));

// 分页搜索获取用户信息
registry.registerPath({
    tags: ['User'],
    method: 'get',
    path: '/api/v1/users',
    description: '查询用户信息',
    request: {
        params: searchUsersSchema,
    },
    responses: {
        ...ResponsesConf,
        200: {
            description: 'OK',
            content: {
                "application/json": {
                    schema: z.array(respnoseUserSchema)
                }
            }
        }
    },
})
router.get('/', validateParams(searchUsersSchema), asyncHandler(getUsersHandler));

// 修改指定用户信息
registry.registerPath({
    tags: ['User'],
    method: 'patch',
    path: '/api/v1/users/update/{id}',
    description: '根据id修改用户信息',
    request: {
        params: searchUsersSchema,
    },
    responses: {
        ...ResponsesConf,
        200: {
            description: 'OK',
        }
    },
})
router.patch('/update/:id',
    validateParams(deleteUserSchema),
    validateBody(updateUsersSchema),
    asyncHandler(updateUserByIdHandler)
);

// 根据id删除用户
registry.registerPath({
    tags: ['User'],
    method: 'delete',
    path: '/api/v1/users/delete/{id}',
    description: '根据id删除用户信息',
    responses: {
        ...ResponsesConf,
        200: {
            description: 'OK',
        }
    },
})
router.delete('/delete/:id', validateParams(deleteUserSchema), asyncHandler(deleteUserByIdHandler));

// 根据ids批量删除用户
registry.registerPath({
    tags: ['User'],
    method: 'post',
    path: '/api/v1/users/batch-delete',
    description: '根据ids批量删除用户',
    request: {
        body: {
            content: {
                "application/json": {
                    schema: z.array(z.string()),
                }
            }
        }
    },
    responses: {
        ...ResponsesConf,
        200: {
            description: 'OK',
        }
    },
})
router.post('/delete-batch', validateBody(z.object({ ids: z.array(z.string().min(1, 'id is required')).min(1, 'ids are required') })), asyncHandler(deleteManyUsersByIdsHandler));

export { router as userProfileRoutes };