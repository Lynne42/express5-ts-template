import type { Request, Response } from 'express';
import { success } from '@/utils/response.js';

import {
    hashPassword,
} from '../user-authentication/user-authentication-helpers.js';

import {
    saveUserProfileToDatabase,
    saveManyUserProfilesToDatabase,
    deleteUserProfileFromDatabaseById,
    deleteManyUserProfilesFromDatabaseByIds,
    retrieveUserProfileFromDatabaseById,
    retrieveManyUserProfilesFromDatabase,
    updateUserProfileInDatabaseById,
} from './user-profile-model.js';

/**
 * @description: 创建用户
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function createUserHandler(request: Request, response: Response) {
    const hashedPassword = await hashPassword(request.body.password);
    const params = {
        ...request.body,
        password: hashedPassword,
    }
    const userProfile = await saveUserProfileToDatabase(params);
    return response.status(200).json(success(userProfile));
}

/**
 * @description: 批量创建用户
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function createManyUsersHandler(request: Request, response: Response) {
    const userProfiles = await saveManyUserProfilesToDatabase(request.body);
    return response.status(200).json(success(userProfiles));
}

/**
 * @description: 更新用户信息
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function updateUserByIdHandler(request: Request, response: Response) {
    const { body, params, header } = request;
    await updateUserProfileInDatabaseById({
        id: params.id,
        data: {
            name: body.name,
        },
    })
    return response.status(200).json(success(true));
}


/**
 * @description: 获取用户列表
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function getUsersHandler(request: Request, response: Response) {
    const { page, pageSize, email, name, startTime, endTime } = request.query;
    const filters: any = {};
    if (email) {
        filters.email = {
            contains: email as string,
        };
    }
    if (name) {
        filters.name = {
            contains: name as string,
        };
    }
    if (startTime && endTime) {
        filters.createdAt = {
            gte: new Date(startTime as string),
            lte: new Date(endTime as string),
        }
    }

    const users = await retrieveManyUserProfilesFromDatabase({
        page: page ? parseInt(page as string, 10) : 1,
        pageSize: pageSize ? parseInt(pageSize as string, 10) : 10,
        ...filters,
    });
    return response.status(200).json(success(users));
}

/**
 * @description: 根据id获取用户信息
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function getUserByIdHandler(request: Request, response: Response) {
    const userProfile = await retrieveUserProfileFromDatabaseById(request.params.id!);
    return response.status(200).json(success(userProfile));
}

/**
 * @description: 根据id删除用户
 * @param {Request} request
 * @param {Response} response
 * @return {*}
 */
export async function deleteUserByIdHandler(request: Request, response: Response) {
    const { id } = request.params;
    await deleteUserProfileFromDatabaseById(id!);
    return response.status(200).json(success(true));
}

/**
 * @description: 根据ids批量删除用户
 * @return {*}
 */
export async function deleteManyUsersByIdsHandler(request: Request, response: Response) {
    const { ids } = request.body;
    await deleteManyUserProfilesFromDatabaseByIds(ids);
    return response.status(200).json(success(true));
}
