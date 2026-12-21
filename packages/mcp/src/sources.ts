import type { RegistryEntry, RegistryItem, ThemeAssets } from '@nachui/registry-client';

export type { RegistryEntry, RegistryItem, ThemeAssets };

export const DOC_LOCALES = ['en', 'es'] as const;
export type DocLocale = (typeof DOC_LOCALES)[number];

export type DocPage = {
  slug: string;
  locale: DocLocale;
  title: string;
  description: string;
  raw: string;
};

export type ComponentLookup =
  | { status: 'found'; component: RegistryItem }
  | { status: 'not-found' }
  | { status: 'invalid' }
  | { status: 'ambiguous'; candidates: string[] };

export interface NachuiSources {
  listComponents(): Promise<RegistryEntry[]>;
  getComponent(slug: string): Promise<ComponentLookup>;
  listDocs(): Promise<DocPage[]>;
  listThemes(): Promise<string[]>;
  getTheme(name: string): Promise<ThemeAssets>;
}
