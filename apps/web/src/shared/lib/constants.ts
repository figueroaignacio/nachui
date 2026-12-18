export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://nachui.tech').replace(
  /\/+$/,
  '',
);
