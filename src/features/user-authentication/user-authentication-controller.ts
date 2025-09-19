import type { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

import {
    getIsPasswordValid,
    hashPassword,
    generateAccessToken,
    generateRefreshToken,
    validateRefreshToken,
} from './user-authentication-helpers.js';
import {
    retrieveUserProfileFromDatabaseByEmail,
    saveUserProfileToDatabase,
} from '../user-profile/user-profile-model.js';


/**
 * @description: Handle user login
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function loginHandler(request: Request, response: Response) {
    try {
        const userProfile = await retrieveUserProfileFromDatabaseByEmail(request.body.email);
        if (!userProfile) {
            return response.status(404).json({ message: 'User not found' });
        }
        const isPasswordValid = await getIsPasswordValid(request.body.password, userProfile.password);
        if (!isPasswordValid) {
            return response.status(404).json({ message: 'Invalid password' });
        }
        const accessToken = generateAccessToken(userProfile);
        const refreshToken = generateRefreshToken(userProfile);

        response.status(200).json({
            access_token: accessToken,
            refresh_token: refreshToken,
        });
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


/**
 * @description: Handle user registration
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function registerHandler(request: Request, response: Response) {
    try {
        const body = request.body;
        const userProfile = await retrieveUserProfileFromDatabaseByEmail(body.email);
        if (!userProfile) {
            const hashedPassword = await hashPassword(body.password);

            const user = await saveUserProfileToDatabase({
                email: body.email,
                password: hashedPassword,
            });
            const accessToken = generateAccessToken(user);
            const refreshToken = generateRefreshToken(user);

            response.status(200).json({
                message: 'Registration successful',
                data: {
                    access_token: accessToken,
                    refresh_token: refreshToken,
                },
            });
        } else {
            return response.status(409).json({ message: 'User already exists' });
        }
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


/**
 * @description: Handle token refresh
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function refreshTokenHandler(request: Request, response: Response) {
    try {
        const { refresh_token } = request.body;
        
        const decoded: any = validateRefreshToken(refresh_token);

        if (!decoded) {
            return response.status(403).json({ message: 'Invalid refresh token' });
        }

        const userProfile = await retrieveUserProfileFromDatabaseByEmail(decoded.email);
        if (!userProfile) {
            return response.status(403).json({ message: 'Invalid refresh token' });
        }

        const newAccessToken = generateAccessToken(userProfile);
        return response.json({ 
            data: {
                accessToken: newAccessToken
            },
            message: 'Token refreshed successfully'
         });

    } catch (error) {
        return response.status(403).json({ message: "Invalid or expired refresh token" });
    }
}
