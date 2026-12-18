import type { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env';
import type { RegistryRepository } from '../registry/registry.repository';
import { McpSources } from './mcp.sources';

jest.mock('@nachui/db', () => ({ db: {}, sql: () => '' }));

function config(values: Partial<Env>) {
  return {
    get: (key: keyof Env) => values[key],
  } as unknown as ConfigService<Env, true>;
}

const row = {
  id: 1,
  name: 'button',
  slug: 'ui/button',
  type: 'ui',
  code: 'export function Button() {}',
  dependencies: null,
  registryDependencies: ['lib/cn'],
};

describe('McpSources', () => {
  const registry = {
    findAll: jest.fn(),
    resolve: jest.fn(),
  };
  const themes = { getAllThemes: jest.fn(), getThemeConfig: jest.fn() };

  function create(values: Partial<Env> = { FRONTEND_URLS: ['https://nachui.tech/'] }) {
    return new McpSources(registry as unknown as RegistryRepository, themes, config(values));
  }

  it('links to DOCS_URL, else the first frontend URL', () => {
    expect(create().siteUrl).toBe('https://nachui.tech');
    expect(
      create({ DOCS_URL: 'http://localhost:3000', FRONTEND_URLS: ['https://x.dev'] }).siteUrl,
    ).toBe('http://localhost:3000');
  });

  it('lists registry rows with empty arrays instead of nulls', async () => {
    registry.findAll.mockResolvedValue([row]);
    await expect(create().listComponents()).resolves.toEqual([
      {
        name: 'button',
        slug: 'ui/button',
        type: 'ui',
        dependencies: [],
        registryDependencies: ['lib/cn'],
      },
    ]);
  });

  it('passes lookups through and strips database columns', async () => {
    registry.resolve.mockResolvedValueOnce({ status: 'found', component: row });
    await expect(create().getComponent('button')).resolves.toEqual({
      status: 'found',
      component: {
        name: 'button',
        slug: 'ui/button',
        type: 'ui',
        code: 'export function Button() {}',
        dependencies: [],
        registryDependencies: ['lib/cn'],
      },
    });

    registry.resolve.mockResolvedValueOnce({ status: 'ambiguous', candidates: ['a/x', 'b/x'] });
    await expect(create().getComponent('x')).resolves.toEqual({
      status: 'ambiguous',
      candidates: ['a/x', 'b/x'],
    });
  });

  it('hides database errors behind a plain message', async () => {
    registry.findAll.mockRejectedValueOnce(new Error('Failed query: select secret'));
    const sources = create();
    jest.spyOn(sources['logger'], 'error').mockImplementation(() => undefined);
    await expect(sources.listComponents()).rejects.toThrow(
      'The NachUI registry is unavailable right now. Try again in a moment.',
    );
  });

  it('hides docs failures behind the same plain message', async () => {
    const sources = create({ DOCS_URL: 'http://127.0.0.1:9' });
    Object.assign(sources, {
      docs: () => Promise.reject(new Error('fetch failed: ECONNREFUSED')),
    });
    jest.spyOn(sources['logger'], 'error').mockImplementation(() => undefined);
    await expect(sources.listDocs()).rejects.toThrow(
      'The NachUI docs are unavailable right now. Try again in a moment.',
    );
  });

  it('reads themes from the themes service', async () => {
    themes.getAllThemes.mockResolvedValue(['default']);
    themes.getThemeConfig.mockResolvedValue({ css: '', utils: '', config: {} });
    const sources = create();
    await expect(sources.listThemes()).resolves.toEqual(['default']);
    await expect(sources.getTheme('default')).resolves.toEqual({ css: '', utils: '', config: {} });
    expect(themes.getThemeConfig).toHaveBeenCalledWith('default');
  });
});
