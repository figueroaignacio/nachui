import type { Metadata } from 'next';
import { buildAlternates, getAbsoluteUrl, getAssetUrl } from './domains';

export const OG_IMAGE = {
  home: getAssetUrl('/images/og/og-home.png'),
  about: getAssetUrl('/images/og/og-about.png'),
  bricks: getAssetUrl('/images/og/og-bricks.png'),
};

const INDEXED: Metadata['robots'] = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
};

interface SocialOptions {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
}

export function socialMetadata({
  locale,
  path,
  title,
  description,
  image = OG_IMAGE.home,
  imageAlt = title,
  type = 'website',
}: SocialOptions): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: {
      title,
      description,
      type,
      locale,
      url: getAbsoluteUrl(locale, path),
      siteName: 'NachUI',
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

interface PageOptions extends Omit<SocialOptions, 'title'> {
  title: string | { absolute: string };
  socialTitle?: string;
  indexed?: boolean;
}

export function pageMetadata({
  title,
  socialTitle = typeof title === 'string' ? `${title} · NachUI` : title.absolute,
  indexed = false,
  ...social
}: PageOptions): Metadata {
  return {
    title,
    description: social.description,
    ...socialMetadata({ ...social, title: socialTitle }),
    alternates: {
      canonical: getAbsoluteUrl(social.locale, social.path),
      languages: buildAlternates(social.path),
    },
    ...(indexed && { robots: INDEXED }),
  };
}
