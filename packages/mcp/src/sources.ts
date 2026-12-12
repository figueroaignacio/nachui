import type { RegistryEntry, RegistryItem, ThemeAssets } from '@repo/registry-client';

export type { RegistryEntry, RegistryItem, ThemeAssets };

export const DOC_LOCALES = ['en', 'es'] as const;
export type DocLocale = (typeof DOC_LOCALES)[number];

/** One published docs page, as the web app's `GET /api/docs` serves it. */
export type DocPage = {
  slug: string;
  locale: DocLocale;
  title: string;
  description: string;
  raw: string;
};

/** What a registry lookup found. Ambiguity is a result, not an error. */
export type ComponentLookup =
  | { status: 'found'; component: RegistryItem }
  | { status: 'not-found' }
  | { status: 'invalid' }
  | { status: 'ambiguous'; candidates: string[] };

/**
 * Everything the server reads. The published package wires these to the
 * public registry API and the docs site over HTTP; the NachUI API wires them
 * to its own repositories in process.
 */
export interface NachuiSources {
  listComponents(): Promise<RegistryEntry[]>;
  getComponent(slug: string): Promise<ComponentLookup>;
  listDocs(): Promise<DocPage[]>;
  listThemes(): Promise<string[]>;
  getTheme(name: string): Promise<ThemeAssets>;
}
