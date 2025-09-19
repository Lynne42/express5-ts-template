import type { UserProfile } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "access_secret";
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || "refresh_secret";


dotenv.config();

/**
 * Hash a password.
 *
 * @param password The password to hash.
 * @returns The hashed password.
 */
export async function hashPassword(password: string) {
    return await bcrypt.hash(password, 10);
}

/**
 * Compare a password with a hashed password.
 *
 * @param password The password to compare.
 * @param hashedPassword The hashed password to compare against.
 * @returns True if the password is valid, false otherwise.
 */
export async function getIsPasswordValid(
    password: string,
    hashedPassword: string,
) {
    return await bcrypt.compare(password, hashedPassword);
}

/**
 * Generate a JWT token. Make sure to define process.env.JWT_SECRET in your
 * environment.
 *
 * @param userProfile The user profile to generate the token for.
 * @returns The generated JWT token.
 */
export function generateJwtToken(userProfile: UserProfile) {
    const tokenPayload = {
        id: userProfile.id,
        email: userProfile.email,
    };
    return jwt.sign(tokenPayload, process.env.JWT_SECRET as string, {
        expiresIn: 60 * 60 * 24 * 365, // 1 year
    });
}

/**
 * Generate a JWT access token
 */
export function generateAccessToken(userProfile: UserProfile) {
    const tokenPayload = {
        id: userProfile.id,
        email: userProfile.email,
    };
    return jwt.sign(tokenPayload, ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRATION || "15m" });
}

/**
 * Generate a JWT refresh token
 */
export function generateRefreshToken(userProfile: UserProfile) {
    const tokenPayload: object = {
        id: userProfile.id,
        email: userProfile.email,
    };
    return jwt.sign(tokenPayload, REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRATION || "7d" });
}

/**
 * @description: Check if a JWT token is valid
 * @return {*}
 */
const isTokenValid = (
  token: jwt.JwtPayload | string,
): token is jwt.JwtPayload => {
  if (
    typeof token === 'object' &&
    token !== null &&
    'id' in token &&
    'email' in token
  ) {
    return true;
  }

  return false;
};

export function getJwtTokenFromHeader(request: Request) {
  const authHeader = request.headers?.authorization;

  if (!authHeader) return null;

  const parts = authHeader.split(" ");
  if (parts.length !== 2) return null;

  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) return null;

  const decodedToken = jwt.verify(token, ACCESS_TOKEN_SECRET as string);

  if (isTokenValid(decodedToken)) {
    return decodedToken;
  }

  throw new Error('Invalid token payload');
}


export function validateRefreshToken(refreshToken: string) {
    const decodedToken = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET as string);
    if (isTokenValid(decodedToken)) {
        return decodedToken;
    }
    throw new Error('Invalid token payload');
}
