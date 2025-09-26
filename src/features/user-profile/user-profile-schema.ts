import { z } from 'zod';
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";

extendZodWithOpenApi(z);


export const createUserSchema = z.object({
    email: z.email().min(1, 'email is required').openapi({ example: 'test@example.com'}),
    name: z.string().min(1, 'name is required').openapi({ example: 'test'}),
    password: z.string()
        .min(6, 'password must be at least 6 characters long')
        .max(12, 'password must be at most 12 characters long')
        .openapi({ example: 'test1234' }),
});

export const batchCreateUserSchema = z.array(createUserSchema)

export const deleteUserSchema = z.object({
    id: z.string().min(1, 'id is required').openapi({example: 'nkldjfdklsfjgfkdsgj'}),
});

export const searchUsersSchema = z.object({
    page: z.number().optional().openapi({example: 1}),
    pageSize: z.number().optional().openapi({example: 10}),
    email: z.string().optional().openapi({example: 'test@example.com'}),
    name: z.string().optional().openapi({example: 'test'}),
});

export const updateUsersSchema = z.object({
    name: z.string().optional().openapi({example: 'test2'}),
});

export const respnoseUserSchema = z.object({
    id: z.string().openapi({example: 'jdlhasfhsjadf'}),
    email: z.email().openapi({example: 'test@qq.com'}),
    name: z.string().openapi({example: 'test'}),
    createdAt: z.date().openapi({example: ''}),
    updatedAt: z.date().openapi({example: ''}),
})