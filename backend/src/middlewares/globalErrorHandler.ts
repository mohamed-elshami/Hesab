import { Prisma } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { ApiError } from '../utils/apiError';
import { sendError } from '../utils/apiResponse';
import { formatZodErrors } from './validateRequest';

export function globalErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof ApiError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  if (err instanceof ZodError) {
    return sendError(res, 400, 'Validation failed', formatZodErrors(err));
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return sendError(res, 409, 'A record with this unique value already exists');
    }
    if (err.code === 'P2025') {
      return sendError(res, 404, 'Requested record was not found');
    }
    if (err.code === 'P2003') {
      return sendError(res, 400, 'Invalid relational reference');
    }
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return sendError(res, 400, 'Malformed JSON request body');
  }

  if (env.NODE_ENV !== 'test') {
    console.error('Unhandled error:', err);
  }

  return sendError(res, 500, 'Internal server error');
}
