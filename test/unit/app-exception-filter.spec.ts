import { describe, expect, it, jest } from '@jest/globals';
import { ArgumentsHost, BadRequestException, Logger } from '@nestjs/common';
import { AppExceptionFilter } from '../../src/app-exception.filter';

describe('unexpected error logging', () => {
  it('preserves a known HTTP exception without logging it as unexpected (SEC-5)', () => {
    const log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const json = jest.fn();
    const response = { locals: { requestId: 'known-id' }, status: jest.fn(() => ({ json })) };
    const host = { switchToHttp: () => ({ getResponse: () => response }) } as unknown as ArgumentsHost;
    const exception = new BadRequestException('Invalid product');
    try {
      new AppExceptionFilter().catch(exception, host);
      expect(response.status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith(exception.getResponse());
      expect(log).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });

  it('records a safe category and request ID without error details or stack', () => {
    const log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const json = jest.fn();
    const response = { locals: { requestId: 'error-id' }, status: jest.fn(() => ({ json })) };
    const host = { switchToHttp: () => ({ getResponse: () => response }) } as unknown as ArgumentsHost;
    const error = new Error('SELECT password FROM private_table');
    error.stack = 'private-stack-secret';
    try {
      new AppExceptionFilter().catch(error, host);
      expect(log).toHaveBeenCalledWith({ requestId: 'error-id', category: 'unexpected_error' });
      const records = JSON.stringify(log.mock.calls);
      expect(records).not.toContain('SELECT password');
      expect(records).not.toContain('private-stack-secret');
      expect(json).toHaveBeenCalledWith({
        statusCode: 500, message: 'Internal server error', error: 'Internal Server Error',
      });
    } finally {
      log.mockRestore();
    }
  });
});
