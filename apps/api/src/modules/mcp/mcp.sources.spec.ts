import type { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env';
import { RegistryRepository } from '../registry/registry.repository';
import { McpSources } from './mcp.sources';

function config(values: Partial<Env>) {
  return {
    get: (key: keyof Env) => values[key],
  } as unknown as ConfigService<Env, true>;
}

const button = {
  name: 'button',
  slug: 'ui/button',
  type: 'ui',
  code: 'export function Button() {}',
  dependencies: [],
  registryDependencies: ['lib/cn'],
};

describe('McpSources', () => {
  const registry = new RegistryRepository([button]);
  const themes = { getAllThemes: jest.fn(), getThemeConfig: jest.fn() };

  function create(values: Partial<Env> = { FRONTEND_URLS: ['https://nachui.tech/'] }) {
    return new McpSources(registry, themes, config(values));
  }

  it('links to DOCS_URL, else the first frontend URL', () => {
    expect(create().siteUrl).toBe('https://nachui.tech');
    expect(
      create({ DOCS_URL: 'http://localhost:3000', FRONTEND_URLS: ['https://x.dev'] }).siteUrl,
    ).toBe('http://localhost:3000');
  });

  it('reads components from the registry', async () => {
    await expect(create().listComponents()).resolves.toMatchObject([{ slug: 'ui/button' }]);
    await expect(create().getComponent('button')).resolves.toEqual({
      status: 'found',
      component: button,
    });
  });

  it('hides docs failures behind a plain message', async () => {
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
