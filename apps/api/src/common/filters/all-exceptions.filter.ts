import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

export const SERVER_PROBLEM_MESSAGE = 'The server had a problem. Try again in a few minutes.';
export const TOO_MANY_REQUESTS_MESSAGE =
  'Too many requests from this address. Wait a minute and try again.';

const RESERVED_FIELDS = new Set(['statusCode', 'timestamp', 'path', 'code', 'message']);

function codeForStatus(status: number): string {
  if (status === 429) return 'rate_limit';
  if (status === 401 || status === 403) return 'auth';
  if (status === 408) return 'timeout';
  if (status >= 500) return 'upstream';
  return 'bad_request';
}

function bodyOf(exception: unknown): Record<string, unknown> {
  if (!(exception instanceof HttpException)) return { message: SERVER_PROBLEM_MESSAGE };
  const response = exception.getResponse();
  if (typeof response === 'string') return { message: response };
  if (typeof response === 'object' && response !== null) {
    const body = { ...(response as Record<string, unknown>) };
    return 'message' in body ? body : { ...body, message: exception.message };
  }
  return { message: exception.message };
}

/** Replaces the framework's default texts with words a person can act on. */
function plainMessage(status: number, message: unknown): unknown {
  if (typeof message !== 'string') return message;
  if (status === 429 && /^ThrottlerException\b/.test(message)) return TOO_MANY_REQUESTS_MESSAGE;
  if (status >= 500 && /^internal server error$/i.test(message.trim())) {
    return SERVER_PROBLEM_MESSAGE;
  }
  return message;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const body = bodyOf(exception);

    this.logger.error(
      `HTTP Status: ${status} Error Message: ${JSON.stringify(body)}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    if (response.headersSent) {
      return;
    }

    const extra = Object.fromEntries(
      Object.entries(body).filter(([key]) => !RESERVED_FIELDS.has(key)),
    );

    response.status(status).json({
      ...extra,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      code: codeForStatus(status),
      message: plainMessage(status, body.message),
    });
  }
}
