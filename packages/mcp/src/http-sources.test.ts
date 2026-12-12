import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDocsCatalog, createHttpSources, parseCatalog, siteUrl } from './http-sources';

const doc = { slug: 'concepts/mcp', locale: 'en', title: 'MCP', description: null, raw: 'Body' };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('siteUrl', () => {
  it('defaults to the public docs and trims trailing slashes', () => {
    expect(siteUrl({})).toBe('https://nachui.tech');
    expect(siteUrl({ NACHUI_SITE_URL: 'http://localhost:3000/' })).toBe('http://localhost:3000');
  });

  it('refuses anything but http and https', () => {
    expect(() => siteUrl({ NACHUI_SITE_URL: 'file:///etc' })).toThrow(/http or https/);
    expect(() => siteUrl({ NACHUI_SITE_URL: 'not a url' })).toThrow(/not a valid URL/);
  });
});

describe('parseCatalog', () => {
  it('reads the site catalog and drops unpublished pages', () => {
    const docs = parseCatalog({
      success: true,
      docs: [doc, { ...doc, slug: 'draft', published: false }],
    });
    expect(docs).toEqual([
      { slug: 'concepts/mcp', locale: 'en', title: 'MCP', description: '', raw: 'Body' },
    ]);
  });

  it('rejects an unexpected shape', () => {
    expect(() => parseCatalog({ nope: true })).toThrow(/can't read/);
  });
});

describe('createDocsCatalog', () => {
  it('fetches once, shares in-flight requests and caches for the ttl', async () => {
    let now = 0;
    const fetchMock = vi.fn(async (_input: string | URL | Request) => json({ docs: [doc] }));
    const catalog = createDocsCatalog({
      url: 'http://docs.test',
      ttlMs: 1000,
      fetch: fetchMock,
      now: () => now,
    });

    const [a, b] = await Promise.all([catalog(), catalog()]);
    expect(a).toBe(b);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://docs.test/api/docs');

    now = 999;
    await catalog();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    now = 1000;
    await catalog();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('keeps serving the last good copy when a refresh fails', async () => {
    let now = 0;
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json({ docs: [doc] }))
      .mockResolvedValueOnce(json({}, 500));
    const catalog = createDocsCatalog({
      url: 'http://docs.test',
      ttlMs: 10,
      fetch: fetchMock,
      now: () => now,
    });

    const first = await catalog();
    now = 50;
    await expect(catalog()).resolves.toBe(first);
  });

  it('explains a first failure', async () => {
    const catalog = createDocsCatalog({
      url: 'http://docs.test',
      fetch: vi.fn(async () => json({}, 402)),
    });
    const failed = catalog();
    await expect(failed).rejects.toThrow(
      "The NachUI docs at http://docs.test couldn't send the page list.",
    );
    await expect(failed).rejects.not.toThrow(/402/);

    const offline = createDocsCatalog({
      url: 'http://docs.test',
      fetch: vi.fn(async () => {
        throw new Error('fetch failed');
      }),
    });
    const unreachable = offline();
    await expect(unreachable).rejects.toThrow(
      'Could not reach the NachUI docs at http://docs.test. Check your internet connection',
    );
    await expect(unreachable).rejects.not.toThrow(/fetch failed/);
  });
});

describe('createHttpSources', () => {
  it('maps registry answers to lookups', async () => {
    vi.stubEnv('NACHUI_API_URL', 'http://registry.test/api/v1');
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.endsWith('/registry/ui/button')) {
        return json({ name: 'button', slug: 'ui/button', code: 'x', dependencies: null });
      }
      if (url.endsWith('/registry/dialog')) {
        return json(
          {
            message: "'dialog' matches more than one component. Use the full name.",
            candidates: ['ui/dialog', 'ai/dialog'],
          },
          409,
        );
      }
      if (url.endsWith('/registry/card')) {
        return json(
          {
            message:
              "NachUI: 'card' exists in more than one family (ai/card, ui/card). Ask for it by its full name, for example 'ai/card'.",
          },
          409,
        );
      }
      return json({ message: 'missing' }, 404);
    });
    vi.stubGlobal('fetch', fetchMock);

    const sources = createHttpSources({ siteUrl: 'http://docs.test' });

    await expect(sources.getComponent('UI/Button')).resolves.toMatchObject({
      status: 'found',
      component: { slug: 'ui/button', dependencies: [], registryDependencies: [] },
    });
    await expect(sources.getComponent('dialog')).resolves.toEqual({
      status: 'ambiguous',
      candidates: ['ai/dialog', 'ui/dialog'],
    });
    await expect(sources.getComponent('card')).resolves.toEqual({
      status: 'ambiguous',
      candidates: ['ai/card', 'ui/card'],
    });
    await expect(sources.getComponent('nope')).resolves.toEqual({ status: 'not-found' });
    await expect(sources.getComponent('../etc')).resolves.toEqual({ status: 'invalid' });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});
