import { z } from 'zod';

import {
  AmbiguousComponentError,
  api,
  ApiError,
  InvalidSlugError,
  isValidSlug,
  NotFoundError,
} from '@repo/registry-client';

import { DOC_LOCALES, type ComponentLookup, type DocPage, type NachuiSources } from './sources';

export const DEFAULT_SITE_URL = 'https://nachui.tech';
export const CATALOG_TTL_MS = 10 * 60_000;
const REQUEST_TIMEOUT_MS = 15_000;

const catalogDocSchema = z.object({
  slug: z.string(),
  locale: z.enum(DOC_LOCALES),
  title: z.string(),
  description: z
    .string()
    .nullish()
    .transform((value) => value ?? ''),
  raw: z.string(),
  published: z.boolean().optional(),
});

const catalogSchema = z.union([
  z.array(catalogDocSchema),
  z.object({ docs: z.array(catalogDocSchema) }).transform((body) => body.docs),
]);

/** The docs site origin, overridable with `NACHUI_SITE_URL` for local or self-hosted docs. */
export function siteUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.NACHUI_SITE_URL?.trim() || DEFAULT_SITE_URL;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new ApiError(
      `NACHUI_SITE_URL is "${raw}", which is not a valid URL. Use one like ${DEFAULT_SITE_URL}, or unset it.`,
    );
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ApiError(
      `NACHUI_SITE_URL is "${raw}", but it must start with http or https. Use one like ${DEFAULT_SITE_URL}, or unset it.`,
    );
  }

  return url.toString().replace(/\/+$/, '');
}

export function parseCatalog(body: unknown): DocPage[] {
  const parsed = catalogSchema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(
      "The NachUI docs sent a page list the MCP server can't read. Check NACHUI_SITE_URL if you set it.",
    );
  }

  return parsed.data
    .filter((doc) => doc.published !== false)
    .map(({ slug, locale, title, description, raw }) => ({
      slug,
      locale,
      title,
      description,
      raw,
    }));
}

export type DocsCatalogOptions = {
  url: string;
  ttlMs?: number;
  fetch?: typeof fetch;
  now?: () => number;
};

/**
 * Fetches `GET /api/docs` once and keeps it for `ttlMs`. Concurrent callers
 * share one request, and a failed refresh keeps serving the last good copy.
 */
export function createDocsCatalog(options: DocsCatalogOptions): () => Promise<DocPage[]> {
  const ttl = options.ttlMs ?? CATALOG_TTL_MS;
  const now = options.now ?? Date.now;
  const doFetch = options.fetch ?? fetch;
  let cached: { docs: DocPage[]; at: number } | null = null;
  let pending: Promise<DocPage[]> | null = null;

  async function load(): Promise<DocPage[]> {
    let response: Response;
    try {
      response = await doFetch(`${options.url}/api/docs`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch {
      throw new ApiError(
        `Could not reach the NachUI docs at ${options.url}. Check your internet connection, or NACHUI_SITE_URL if you set it.`,
      );
    }

    if (!response.ok) {
      throw new ApiError(
        `The NachUI docs at ${options.url} couldn't send the page list. Try again in a few minutes, or check NACHUI_SITE_URL if you set it.`,
      );
    }

    const docs = parseCatalog(await response.json());
    cached = { docs, at: now() };
    return docs;
  }

  return async () => {
    if (cached && now() - cached.at < ttl) return cached.docs;
    if (!pending) {
      pending = load().finally(() => {
        pending = null;
      });
    }

    try {
      return await pending;
    } catch (error) {
      if (cached) return cached.docs;
      throw error;
    }
  };
}

async function lookup(slug: string): Promise<ComponentLookup> {
  const value = slug.trim().toLowerCase();
  if (!isValidSlug(value)) return { status: 'invalid' };

  try {
    return { status: 'found', component: await api.getComponent(value) };
  } catch (error) {
    if (error instanceof NotFoundError) return { status: 'not-found' };
    if (error instanceof InvalidSlugError) return { status: 'invalid' };
    if (error instanceof AmbiguousComponentError) {
      const candidates =
        error.candidates.length > 0
          ? error.candidates
          : (error.message.match(/[a-z0-9-]+\/[a-z0-9-]+/g) ?? []);
      return { status: 'ambiguous', candidates: [...new Set(candidates)].sort() };
    }
    throw error;
  }
}

/**
 * Sources for the published package: the registry API (`NACHUI_API_URL`) and
 * the docs site (`NACHUI_SITE_URL`), both public and read-only.
 */
export function createHttpSources(options: { siteUrl?: string } = {}): NachuiSources {
  const listDocs = createDocsCatalog({ url: options.siteUrl ?? siteUrl() });

  return {
    listComponents: () => api.getComponents(),
    getComponent: lookup,
    listDocs,
    listThemes: () => api.getThemes(),
    getTheme: (name) => api.getTheme(name),
  };
}
