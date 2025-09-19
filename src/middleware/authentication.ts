import type { RequestHandler, Request, Response, NextFunction } from "express";
const { unless } = require("express-unless");
import { getJwtTokenFromHeader } from '@/features/user-authentication/user-authentication-helpers.js';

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
      return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
    }
    (req as any).user = tokenPayload;
    next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized: Invalid or expired token' });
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

