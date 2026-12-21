import { describe, expect, it } from 'vitest';
import { SITE_URL } from './constants';
import { OG_IMAGE, pageMetadata } from './metadata';

describe('pageMetadata', () => {
  const page = { locale: 'es', path: '/bricks', title: 'Bricks', description: 'Pages' };

  it('repeats title, description and image in every card', () => {
    expect(pageMetadata(page)).toMatchObject({
      title: 'Bricks',
      openGraph: { title: 'Bricks · NachUI', type: 'website', images: [{ url: OG_IMAGE.home }] },
      twitter: { title: 'Bricks · NachUI', description: 'Pages', images: [OG_IMAGE.home] },
      alternates: { canonical: `${SITE_URL}/es/bricks` },
    });
    expect(pageMetadata(page)).not.toHaveProperty('robots');
  });

  it('takes its own social title, image and robots', () => {
    const metadata = pageMetadata({
      ...page,
      title: { absolute: 'NachUI · Home' },
      socialTitle: 'Home',
      image: OG_IMAGE.about,
      type: 'article',
      indexed: true,
    });

    expect(metadata).toMatchObject({
      openGraph: { title: 'Home', type: 'article', images: [{ url: OG_IMAGE.about, alt: 'Home' }] },
      robots: { index: true },
    });
  });
});
