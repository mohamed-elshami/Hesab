import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/apiError';

export const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;
/** Avoid rewriting session rows on every authenticated request while still sliding the 14-day inactivity window. */
export const SESSION_SLIDE_THROTTLE_MS = 60 * 60 * 1000;

export interface AuthTokenPayload {
  sub: string;
  sid: string;
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAMESITE,
    maxAge: SESSION_TTL_MS,
    path: '/',
  };
}

/** clearCookie must repeat Secure/SameSite/Path or browsers keep the auth cookie. */
export function clearAuthCookie(res: Response): void {
  const options = getAuthCookieOptions();
  res.clearCookie(env.COOKIE_NAME, {
    path: options.path,
    secure: options.secure,
    sameSite: options.sameSite,
    httpOnly: options.httpOnly,
  });
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  const cookieToken = req.cookies?.[env.COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) {
    return cookieToken.trim();
  }

  return null;
}

export async function authGuard(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new ApiError(401, 'Authentication required');
    }

    let decoded: AuthTokenPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
    } catch {
      throw new ApiError(401, 'Invalid or expired authentication token');
    }

    if (!decoded?.sub || !decoded?.sid) {
      throw new ApiError(401, 'Invalid authentication token payload');
    }

    const session = await prisma.session.findUnique({
      where: { id: decoded.sid },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            currency: true,
            monthlyBudget: true,
          },
        },
      },
    });

    const now = new Date();

    if (!session || session.userId !== decoded.sub) {
      clearAuthCookie(res);
      throw new ApiError(401, 'Session is invalid or has been logged out');
    }

    if (session.expiresAt <= now) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
      clearAuthCookie(res);
      throw new ApiError(401, 'Session expired due to inactivity');
    }

    // Slide the 14-day inactivity window, but throttle DB/cookie writes
    const msSinceLastActive = now.getTime() - session.lastActiveAt.getTime();
    if (msSinceLastActive >= SESSION_SLIDE_THROTTLE_MS) {
      const newExpiresAt = new Date(now.getTime() + SESSION_TTL_MS);
      await prisma.session.update({
        where: { id: session.id },
        data: {
          lastActiveAt: now,
          expiresAt: newExpiresAt,
        },
      });

      if (req.cookies?.[env.COOKIE_NAME]) {
        res.cookie(env.COOKIE_NAME, token, getAuthCookieOptions());
      }
    }

    req.sessionId = session.id;
    req.user = {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      currency: session.user.currency,
      monthlyBudget: session.user.monthlyBudget
        ? Number(session.user.monthlyBudget.toString())
        : null,
    };

    next();
  } catch (err) {
    next(err);
  }
}
