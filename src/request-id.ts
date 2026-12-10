import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

export function resolveRequestId(value: string | undefined): string {
  return value && /^[A-Za-z0-9_-]{1,128}$/.test(value) ? value : randomUUID();
}

export function requestIdMiddleware(request: Request, response: Response, next: NextFunction): void {
  const id = resolveRequestId(request.get('X-Request-ID'));
  response.locals.requestId = id;
  response.setHeader('X-Request-ID', id);
  next();
}
