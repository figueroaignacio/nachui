import { DEFAULT_LOCALE, LOCALES, SITE_URL } from './constants';

export const GITHUB_REPO_URL = 'https://github.com/figueroaignacio/ui';

export const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues/new`;

const DOCS_CONTENT_ROOT = 'apps/web/src/content/docs';

export function getDocEditUrl(sourceFilePath: string): string {
  return `${GITHUB_REPO_URL}/edit/main/${DOCS_CONTENT_ROOT}/${sourceFilePath}`;
}

function normalizePath(path: string): string {
  const cleaned = path === '/' ? '/' : path.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function getAbsoluteUrl(locale: string, path = ''): string {
  return `${SITE_URL}/${locale}${normalizePath(path)}`;
}

export function getAssetUrl(path: string): string {
  return `${SITE_URL}${normalizePath(path)}`;
}

export function buildAlternates(path = '') {
  const cleaned = path === '/' ? '/' : path.replace(/\/+$/, '');
  const cleanPath = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;

  const languages: Record<string, string> = {};
  for (const locale of LOCALES) {
    languages[locale] = `${SITE_URL}/${locale}${cleanPath}`;
  }
  languages['x-default'] = `${SITE_URL}/${DEFAULT_LOCALE}${cleanPath}`;

  return languages;
}
