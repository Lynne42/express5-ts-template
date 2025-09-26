import type { RequestHandler } from "express";
import { unless } from 'express-unless';
// const { unless } = require("express-unless");
import { getJwtTokenFromHeader } from '@/features/user-authentication/user-authentication-helpers.js';
import { ApiError, ERROR_CODES } from '@/utils/api-error.js';
import { error as responseError } from '@/utils/response.js';
interface MiddlewareWithUnless extends RequestHandler {
  unless?: typeof unless;
}
/**
 * Gets the user's token payload from the JWT token.
 * Throws an error if no valid token exists.
 *
 * @param request The request object to get the token from.
 * @returns The token payload containing the user's ID and email.
 */
const requireAuthentication: MiddlewareWithUnless = (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'test') {
      req.user = { id: 'test-user-id', email: 'test@example.com' }; // 模拟登录用户
      return next();
    }
    const tokenPayload = getJwtTokenFromHeader(req);
    if (!tokenPayload) {
      throw new ApiError(ERROR_CODES.UNAUTHORIZED, 'Unauthorized: Invalid or expired token', 401);
    }
    (req as any).user = tokenPayload;
    next();
  } catch (error) {
    if(error?.name === 'TokenExpiredError') {
      return res.status(401).json(responseError(401, 'token已过期'))
    } 
    if(error?.name === 'JsonWebTokenError') {
      return res.status(403).json(responseError(403, 'token无效'))
    }
    next(error)
  }
};

requireAuthentication.unless = unless;

export const authenticationMiddleware: RequestHandler = requireAuthentication?.unless({
  path: [
    "/api/v1/health-check",
    "/api/v1/auth/login",
    "/api/v1/auth/register",
    "/api/v1/auth/refresh-token",
    { url: /\/public\/.*/, methods: ["GET"] },
  ],
}) as unknown as RequestHandler;

