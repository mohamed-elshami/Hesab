import { Response } from 'express';
import { ValidationErrorDetail } from './apiError';

interface SuccessResponseOptions<T> {
  statusCode?: number;
  data: T;
  message?: string;
}

export function sendSuccess<T>(
  res: Response,
  { statusCode = 200, data, message = 'Success' }: SuccessResponseOptions<T>
) {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
    errors: [],
  });
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  errors: ValidationErrorDetail[] = []
) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    message,
    errors,
  });
}
