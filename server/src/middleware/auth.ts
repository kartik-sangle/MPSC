import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ACCESS_RESTRICTED_MESSAGE, isPhoneWhitelisted } from '../config/whitelist.js';
import { dbGet } from '../db/database.js';

export interface AuthPayload {
  userId: number;
  phone: string;
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    phone: string;
    fullName: string;
  };
}

export const AUTH_COOKIE_NAME = 'mpsc_session';

export function signSessionToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: '7d' });
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: env.isDev ? 'lax' : 'none',
    secure: !env.isDev,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: env.isDev ? 'lax' : 'none',
    secure: !env.isDev,
    path: '/',
  });
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cookieToken = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const token = cookieToken || bearerToken;

    if (!token) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    const userRow = await dbGet<{ id: number; phone: string; full_name: string; is_verified: number }>(
      `SELECT id, phone, full_name, is_verified FROM users WHERE id = ?`,
      [decoded.userId]
    );

    if (!userRow || userRow.is_verified !== 1) {
      res.status(401).json({ error: 'Invalid or unverified session' });
      return;
    }

    if (!isPhoneWhitelisted(userRow.phone)) {
      clearAuthCookie(res);
      res.status(403).json({ error: ACCESS_RESTRICTED_MESSAGE });
      return;
    }

    req.user = {
      id: userRow.id,
      phone: userRow.phone,
      fullName: userRow.full_name,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}
