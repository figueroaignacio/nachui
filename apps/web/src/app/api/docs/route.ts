import { ContentRepository } from '@/lib/content-repository';

export const dynamic = 'force-static';

export function GET() {
  const docs = ContentRepository.getDocs()
    .filter((doc) => doc.published)
    .map(({ slug, locale, title, description, raw }) => ({
      slug,
      locale,
      title,
      description,
      raw,
    }));

  return Response.json({ success: true, docs });
}
