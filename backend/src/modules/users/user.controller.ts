import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import * as userService from './user.service';

export async function getMeController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await userService.getMe(req.user!.id);
    sendSuccess(res, {
      statusCode: 200,
      data: user,
      message: 'User profile retrieved',
    });
  } catch (err) {
    next(err);
  }
}

export async function updateMeController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await userService.updateMe(req.user!.id, req.body);
    sendSuccess(res, {
      statusCode: 200,
      data: user,
      message: 'User profile updated',
    });
  } catch (err) {
    next(err);
  }
}
