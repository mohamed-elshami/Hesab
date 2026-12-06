import { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env';
import {
  clearAuthCookie,
  getAuthCookieOptions,
} from '../../middlewares/authGuard';
import { sendSuccess } from '../../utils/apiResponse';
import * as authService from './auth.service';

export async function registerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.register(req.body);
    res.cookie(env.COOKIE_NAME, result.token, getAuthCookieOptions());
    sendSuccess(res, {
      statusCode: 201,
      data: result,
      message: 'Account created successfully',
    });
  } catch (err) {
    next(err);
  }
}

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.login(req.body);
    res.cookie(env.COOKIE_NAME, result.token, getAuthCookieOptions());
    sendSuccess(res, {
      statusCode: 200,
      data: result,
      message: 'Logged in successfully',
    });
  } catch (err) {
    next(err);
  }
}

export async function logoutController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (req.sessionId) {
      await authService.logout(req.sessionId);
    }
    clearAuthCookie(res);
    sendSuccess(res, {
      statusCode: 200,
      data: null,
      message: 'Logged out successfully',
    });
  } catch (err) {
    next(err);
  }
}
