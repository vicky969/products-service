import { Logger } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

const logger = new Logger('Request');

function safePath(path: string): string {
  if (path === '/products' || /^\/products\/\d{1,10}(\/stock)?$/.test(path)) {
    return path;
  }
  return '[unmatched]';
}

export function requestLoggingMiddleware(request: Request, response: Response, next: NextFunction): void {
  const started = process.hrtime.bigint();
  response.on('finish', () => {
    logger.log({
      requestId: response.locals.requestId,
      method: ['GET', 'POST', 'PATCH', 'DELETE'].includes(request.method) ? request.method : 'OTHER',
      path: safePath(request.path),
      status: response.statusCode,
      durationMs: Number(process.hrtime.bigint() - started) / 1_000_000,
    });
  });
  next();
}
