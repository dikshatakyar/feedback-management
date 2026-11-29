import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { AppError } from './errors.js';

function parse(schema: ZodType, input: unknown) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((i) => i.message).join('; ');
    throw new AppError(400, 'VALIDATION_ERROR', message);
  }
  return result.data;
}

export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = parse(schema, req.body);
    next();
  };
}

/** Only checks the params; they stay strings, as Express types them. */
export function validateParams(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    parse(schema, req.params);
    next();
  };
}
