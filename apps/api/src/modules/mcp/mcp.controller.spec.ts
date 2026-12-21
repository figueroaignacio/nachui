import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AllExceptionsFilter } from '../../common/filters/all-exceptions.filter';
import { McpController } from './mcp.controller';
import { McpSources } from './mcp.sources';

jest.mock('@nachui/db', () => ({ db: {}, sql: () => '' }));

const sources = {
  siteUrl: 'https://nachui.tech',
  listComponents: jest.fn(() =>
    Promise.resolve([
      { name: 'button', slug: 'ui/button', type: 'ui', dependencies: [], registryDependencies: [] },
    ]),
  ),
  getComponent: jest.fn(() =>
    Promise.resolve({
      status: 'found',
      component: {
        name: 'button',
        slug: 'ui/button',
        type: 'ui',
        code: 'export function Button() {}',
        dependencies: [],
        registryDependencies: [],
      },
    }),
  ),
  listDocs: jest.fn(() => Promise.resolve([])),
  listThemes: jest.fn(() => Promise.resolve(['default'])),
  getTheme: jest.fn(),
};

const ACCEPT = 'application/json, text/event-stream';

type RpcBody = {
  result: {
    serverInfo: { name: string };
    instructions: string;
    tools: Array<{ name: string }>;
    content: Array<{ text: string }>;
  };
  error: { message: string };
};

function body(res: { body: unknown }): RpcBody {
  return res.body as RpcBody;
}

function rpc(method: string, params: Record<string, unknown> = {}, id = 1) {
  return { jsonrpc: '2.0', id, method, params };
}

describe('McpController', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [McpController],
      providers: [{ provide: McpSources, useValue: sources }],
    }).compile();

    app = moduleRef.createNestApplication({ logger: false });
    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('answers initialize with the server info', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/mcp')
      .set('Accept', ACCEPT)
      .send(
        rpc('initialize', {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'test', version: '1.0.0' },
        }),
      )
      .expect(200);

    expect(body(res).result.serverInfo).toMatchObject({ name: 'nachui' });
    expect(body(res).result.instructions).toContain('list_components');
  });

  it('lists and calls tools without a session', async () => {
    const list = await request(app.getHttpServer())
      .post('/api/v1/mcp')
      .set('Accept', ACCEPT)
      .send(rpc('tools/list'))
      .expect(200);
    expect(body(list).result.tools.map((tool) => tool.name)).toContain('get_component');

    const call = await request(app.getHttpServer())
      .post('/api/v1/mcp')
      .set('Accept', ACCEPT)
      .send(rpc('tools/call', { name: 'get_component', arguments: { name: 'button' } }, 2))
      .expect(200);
    expect(body(call).result.content[0]?.text).toContain('## src/components/button.tsx');
    expect(sources.getComponent).toHaveBeenCalledWith('button');
  });

  it('refuses GET, since there is no stream to open', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/mcp').expect(405);
    expect(res.headers.allow).toBe('POST');
    expect(body(res).error.message).toContain('POST');
  });
});
