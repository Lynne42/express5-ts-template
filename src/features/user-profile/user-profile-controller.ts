import type { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

import {
    hashPassword,
} from '../user-authentication/user-authentication-helpers.js';

import {
    saveUserProfileToDatabase
} from './user-profile-model.js';


export async function createUserHandler(request: Request, response: Response) {
    try {
        const hashedPassword = await hashPassword(request.body.password);
        const params = {
            ...request.body,
            password: hashedPassword,
        }
        const userProfile = await saveUserProfileToDatabase(params);
        response.status(200).json(userProfile);
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            console.error('Prisma error code:', error.code);
            console.error('Prisma error meta:', error.meta);
            response.status(400).json({ message: 'Prisma validation error', code: error.code, meta: error.meta });
        } else {
            console.error('Unexpected error:', error);
            response.status(500).json({ message: 'Internal Server Error' });
        }
    }
}