import { describe, expect, it, jest } from '@jest/globals';
import { Logger } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { requestLoggingMiddleware } from '../../src/request-logging';

describe('safe request completion logging', () => {
  it('logs only allowed fields and excludes sensitive request data', () => {
    const log = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    let finish: (() => void) | undefined;
    const request = { method: 'POST', path: '/products', query: { token: 'query-secret' },
      headers: { authorization: 'header-secret' }, body: { nested: { password: 'body-secret' } } } as unknown as Request;
    const response = { locals: { requestId: 'test-id' }, statusCode: 400,
      on: (_event: string, callback: () => void): void => { finish = callback; } } as unknown as Response;
    const next = jest.fn<NextFunction>();
    try {
      requestLoggingMiddleware(request, response, next as unknown as NextFunction);
      if (!finish) throw new Error('finish handler was not registered');
      finish();
      expect(next).toHaveBeenCalledTimes(1);
      expect(log).toHaveBeenCalledWith(expect.objectContaining({
        requestId: 'test-id', method: 'POST', path: '/products', status: 400,
        durationMs: expect.any(Number),
      }));
      const output = JSON.stringify(log.mock.calls);
      expect(output).not.toContain('query-secret');
      expect(output).not.toContain('header-secret');
      expect(output).not.toContain('body-secret');
    } finally {
      log.mockRestore();
    }
  });

  it('does not log unrecognised paths that could contain sensitive values', () => {
    const log = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    let finish: (() => void) | undefined;
    const request = { method: 'GET', path: '/products/SQL-secret' } as Request;
    const response = { locals: { requestId: 'test-id' }, statusCode: 400,
      on: (_event: string, callback: () => void): void => { finish = callback; } } as unknown as Response;
    try {
      requestLoggingMiddleware(request, response, jest.fn<NextFunction>() as unknown as NextFunction);
      if (!finish) throw new Error('finish handler was not registered');
      finish();
      expect(JSON.stringify(log.mock.calls)).not.toContain('SQL-secret');
    } finally {
      log.mockRestore();
    }
  });
});
