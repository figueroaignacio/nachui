import { z } from 'zod';

export const DEFAULT_API_URL = 'https://api-nach-ui.vercel.app/api/v1';
export const REQUEST_TIMEOUT_MS = 15_000;

const stringList = z
  .array(z.string())
  .nullish()
  .transform((value) => value ?? []);

const registryItemSchema = z.object({
  name: z.string(),
  slug: z.string(),
  type: z.string().nullish(),
  code: z.string(),
  dependencies: stringList,
  registryDependencies: stringList,
});

const registryEntrySchema = registryItemSchema.omit({ code: true });

const themeSchema = z.object({
  css: z.string(),
  config: z.record(z.string(), z.unknown()),
  utils: z.string(),
});

export type RegistryItem = z.infer<typeof registryItemSchema>;
export type RegistryEntry = z.infer<typeof registryEntrySchema>;
export type ThemeAssets = z.infer<typeof themeSchema>;

export class ApiError extends Error {}

/** Thrown when a bare name exists in more than one family. */
export class AmbiguousComponentError extends ApiError {
  constructor(
    message: string,
    readonly candidates: string[] = [],
  ) {
    super(message);
  }
}

export class NotFoundError extends ApiError {}

/** The registry base URL, overridable with `NACHUI_API_URL` for local or self-hosted APIs. */
export function apiUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.NACHUI_API_URL?.trim() || DEFAULT_API_URL;

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new ApiError(
      `NACHUI_API_URL is "${raw}", which is not a URL. Use one like ${DEFAULT_API_URL}, or unset it.`,
    );
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ApiError(
      `NACHUI_API_URL is "${raw}", but it must start with http or https. Use one like ${DEFAULT_API_URL}, or unset it.`,
    );
  }

  return url.toString().replace(/\/+$/, '');
}

type ErrorBody = { message?: string; candidates: string[] };

async function errorBody(response: Response): Promise<ErrorBody> {
  const body = (await response.json().catch(() => null)) as {
    message?: unknown;
    candidates?: unknown;
  } | null;
  const candidates = Array.isArray(body?.candidates)
    ? body.candidates.filter((value): value is string => typeof value === 'string')
    : [];
  return {
    message: typeof body?.message === 'string' ? body.message : undefined,
    candidates,
  };
}

function statusMessage(status: number, base: string, pathname: string): string {
  if (status === 429) {
    return 'The NachUI registry got too many requests from this address. Wait a minute and try again.';
  }
  if (status >= 500) {
    return 'The NachUI registry is having trouble right now. Try again in a few minutes.';
  }
  if (status === 404) {
    return `The NachUI registry at ${base} has nothing at ${pathname}. Check NACHUI_API_URL if you set it.`;
  }
  return `The NachUI registry at ${base} turned down the request for ${pathname}. Check NACHUI_API_URL if you set it, or try again in a few minutes.`;
}

async function request<T>(pathname: string, schema: z.ZodType<T>): Promise<T> {
  const base = apiUrl();
  let response: Response;
  let body: unknown;

  try {
    response = await fetch(`${base}${pathname}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      const { message, candidates } = await errorBody(response);
      const text = message ?? statusMessage(response.status, base, pathname);
      if (response.status === 409) {
        throw new AmbiguousComponentError(
          message ??
            'That name matches more than one component. Use the full name, like ui/button.',
          candidates,
        );
      }
      if (response.status === 404) throw new NotFoundError(text);
      throw new ApiError(text);
    }

    body = await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      throw new ApiError(
        `The NachUI registry at ${base} didn't answer within ${REQUEST_TIMEOUT_MS / 1000}s.\nCheck your internet connection, or try again in a few minutes.`,
      );
    }
    throw new ApiError(
      `Could not reach the NachUI registry at ${base}.\nCheck your internet connection, or NACHUI_API_URL if you set it.`,
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(
      `The NachUI registry at ${base} sent an answer NachUI can't read for ${pathname}.\nCheck NACHUI_API_URL if you set it.`,
    );
  }
  return parsed.data;
}

export const api = {
  getComponents(): Promise<RegistryEntry[]> {
    return request('/registry', z.array(registryEntrySchema));
  },

  getComponent(slug: string): Promise<RegistryItem> {
    const path = slug.split('/').map(encodeURIComponent).join('/');
    return request(`/registry/${path}`, registryItemSchema);
  },

  getTheme(theme: string = 'default'): Promise<ThemeAssets> {
    return request(`/themes/${encodeURIComponent(theme)}`, themeSchema);
  },

  getThemes(): Promise<string[]> {
    return request('/themes', z.array(z.string()));
  },
};
