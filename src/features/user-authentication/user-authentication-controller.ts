import type { Request, Response } from 'express';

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

import { ApiError, ERROR_CODES } from "@/utils/api-error.js";
import { success } from "@/utils/response.js";

/**
 * @description: Handle user login
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function loginHandler(request: Request, response: Response) {
    const userProfile = await retrieveUserProfileFromDatabaseByEmail(request.body.email);
    if (!userProfile) {
        throw new ApiError(ERROR_CODES.USER_NOT_FOUND, "User not found", 404);
    }
    const isPasswordValid = await getIsPasswordValid(request.body.password, userProfile.password);
    if (!isPasswordValid) {
        throw new ApiError(ERROR_CODES.INVALID_PASSWORD, "Invalid password", 404);
    }
    const accessToken = generateAccessToken(userProfile);
    const refreshToken = generateRefreshToken(userProfile);

    return response.status(200).json(success({
        access_token: accessToken,
        refresh_token: refreshToken,
    }));
}


/**
 * @description: Handle user registration
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function registerHandler(request: Request, response: Response) {
    const body = request.body;
    const userProfile = await retrieveUserProfileFromDatabaseByEmail(body.email);
    if (!userProfile) {
        const hashedPassword = await hashPassword(body.password);

        const user = await saveUserProfileToDatabase({
            email: body.email,
            password: hashedPassword,
            name: body.name || body.email,
        });
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        return response.status(200).json(success({
            access_token: accessToken,
            refresh_token: refreshToken,
            ...user,
        }));
    } else {
        throw new ApiError(ERROR_CODES.USER_ALREADY_EXISTS, "User already exists", 409);
    }
}


/**
 * @description: Handle token refresh
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function refreshTokenHandler(request: Request, response: Response) {
    const { refresh_token } = request.body;
    const decoded: any = validateRefreshToken(refresh_token);

    if (!decoded) {
        throw new ApiError(ERROR_CODES.TOKEN_EXPIRED, 'Refresh token is invalid or expired', 403);
    }

    const userProfile = await retrieveUserProfileFromDatabaseByEmail(decoded.email);
    if (!userProfile) {
        throw new ApiError(ERROR_CODES.TOKEN_EXPIRED, 'User not found', 403);
    }

    const newAccessToken = generateAccessToken(userProfile);
    return response.status(200).json(success(
        {
            accessToken: newAccessToken
        },
    ));
}
