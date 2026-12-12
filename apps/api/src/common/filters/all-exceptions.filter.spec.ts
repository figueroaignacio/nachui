import {
  type ArgumentsHost,
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import {
  AllExceptionsFilter,
  SERVER_PROBLEM_MESSAGE,
  TOO_MANY_REQUESTS_MESSAGE,
} from './all-exceptions.filter';

function run(exception: unknown) {
  const json = jest.fn<void, [Record<string, unknown>]>();
  const status = jest.fn(() => ({ json }));
  const response = { headersSent: false, status };
  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => ({ url: '/api/v1/studio/projects/1/chat' }),
    }),
  } as unknown as ArgumentsHost;
  new AllExceptionsFilter().catch(exception, host);
  return { status, body: json.mock.calls[0]?.[0] ?? {} };
}

describe('AllExceptionsFilter', () => {
  beforeAll(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it('keeps the extra fields of an object response', () => {
    const resetsAt = '2026-12-13T00:00:00.000Z';
    const { status, body } = run(
      new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          error: 'limit',
          message: 'You used all 20 generations for today.',
          resetsAt,
          candidates: ['ui/button', 'ai/button'],
        },
        HttpStatus.TOO_MANY_REQUESTS,
      ),
    );

    expect(status).toHaveBeenCalledWith(429);
    expect(body).toMatchObject({
      statusCode: 429,
      path: '/api/v1/studio/projects/1/chat',
      code: 'rate_limit',
      error: 'limit',
      message: 'You used all 20 generations for today.',
      resetsAt,
      candidates: ['ui/button', 'ai/button'],
    });
    expect(typeof body.timestamp).toBe('string');
  });

  it('passes the error field the Studio client reads', () => {
    const { body } = run(
      new ConflictException({ error: 'repo_access', message: 'Connect repositories first.' }),
    );
    expect(body).toMatchObject({
      statusCode: 409,
      code: 'bad_request',
      error: 'repo_access',
      message: 'Connect repositories first.',
    });
  });

  it('never lets a response override the fields it owns', () => {
    const { body } = run(
      new BadRequestException({ code: 'other', path: '/x', statusCode: 200, message: 'No.' }),
    );
    expect(body).toMatchObject({ statusCode: 400, code: 'bad_request', message: 'No.' });
    expect(body.path).toBe('/api/v1/studio/projects/1/chat');
  });

  it('reads plain string responses', () => {
    const { body } = run(new HttpException('Use a folder like src.', HttpStatus.BAD_REQUEST));
    expect(body.message).toBe('Use a folder like src.');
  });

  it('keeps validation message lists', () => {
    const { body } = run(new BadRequestException(['name is empty', 'name is too long']));
    expect(body.message).toEqual(['name is empty', 'name is too long']);
  });

  it('answers unknown errors in plain words', () => {
    const { status, body } = run(new Error('db is down'));
    expect(status).toHaveBeenCalledWith(500);
    expect(body).toMatchObject({ code: 'upstream', message: SERVER_PROBLEM_MESSAGE });

    expect(run(new InternalServerErrorException()).body.message).toBe(SERVER_PROBLEM_MESSAGE);
  });

  it('rewrites the throttler text', () => {
    const { status, body } = run(new ThrottlerException());
    expect(status).toHaveBeenCalledWith(429);
    expect(body).toMatchObject({ code: 'rate_limit', message: TOO_MANY_REQUESTS_MESSAGE });
  });

  it('writes nothing once headers are sent', () => {
    const json = jest.fn();
    const response = { headersSent: true, status: jest.fn(() => ({ json })) };
    const host = {
      switchToHttp: () => ({ getResponse: () => response, getRequest: () => ({ url: '/' }) }),
    } as unknown as ArgumentsHost;
    new AllExceptionsFilter().catch(new Error('late'), host);
    expect(response.status).not.toHaveBeenCalled();
  });
});
