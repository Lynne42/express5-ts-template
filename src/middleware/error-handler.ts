import type { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { ApiError, ERROR_CODES } from "@/utils/api-error.js";
import { error as responseError } from "@/utils/response.js";

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
    // Prisma 相关错误集中处理
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        console.error("🔥 Prisma error:", err.code, err.meta);
        if (err.code === 'P2002') {
            return res.status(409).json(responseError(
                ERROR_CODES.DUPLICATE_RESOURCE,
                'Resource already exists',
                err.meta
            ));
        }
        return res.status(400).json(responseError(
            ERROR_CODES.PRISMA_ERROR,
            `Prisma error: ${err.code}`,
            err.meta
        ));
    }

    // 参数校验错误
    if (err instanceof ZodError) {
        return res.status(400).json(responseError(
            400,
            'Bad Parameter Validate',
            err.issues.map(issue => ({
                field: issue.path.join('.'),
                message: issue.message,
                code: issue.code,
            }))
        ));
    }

    // 业务错误
    if (err instanceof ApiError) {
        return res.status(err.httpStatus).json(responseError(err.code, err.message));
    }

    // 未知错误
    return res.status(500).json(responseError(500, "Internal Server Error"));
}