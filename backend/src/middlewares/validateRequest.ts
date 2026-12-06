import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { ApiError, ValidationErrorDetail } from '../utils/apiError';

export function formatZodErrors(error: ZodError): ValidationErrorDetail[] {
  return error.issues.map((issue) => {
    const pathParts = issue.path.filter(
      (part, index) => !(index === 0 && (part === 'body' || part === 'query' || part === 'params'))
    );

    return {
      field: pathParts.length > 0 ? pathParts.join('.') : 'root',
      message: issue.message,
    };
  });
}

export function validateRequest(schema: AnyZodObject) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      next(new ApiError(400, 'Validation failed', formatZodErrors(result.error)));
      return;
    }

    if (result.data.body !== undefined) {
      req.body = result.data.body;
    }
    if (result.data.query !== undefined) {
      req.query = result.data.query;
    }
    if (result.data.params !== undefined) {
      req.params = result.data.params;
    }

    next();
  };
}
