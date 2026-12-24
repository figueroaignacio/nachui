import { ICON_CATALOG } from '@/features/icons/lib/icons';
import { THEME_PRESETS } from '@/features/themes/lib/presets';
import { LOCALES } from '@/lib/constants';
import { getDocsSections } from '@/lib/docs-navigation';
import { Badge } from '@nachui/ui/components/badge';
import { Separator } from '@nachui/ui/components/separator';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';

const PROFILES = [
  { id: 'portfolio', label: 'ignaciofigueroa.dev', href: 'https://ignaciofigueroa.dev' },
  {
    id: 'code',
    label: 'github.com/figueroaignacio',
    href: 'https://github.com/figueroaignacio',
  },
  {
    id: 'linkedin',
    label: 'in/figueroa-ignacio',
    href: 'https://www.linkedin.com/in/figueroa-ignacio/',
  },
] as const;

const COMPONENT_FAMILIES = ['ai', 'ui', 'layout'];

export async function AboutView() {
  const t = await getTranslations('sections.about');
  const sections = getDocsSections(await getTranslations('docs'));
  const stats = [
    {
      id: 'components',
      value: sections
        .filter((section) => COMPONENT_FAMILIES.includes(section.id))
        .reduce((sum, section) => sum + section.items.length, 0),
    },
    { id: 'icons', value: ICON_CATALOG.length },
    { id: 'themes', value: THEME_PRESETS.length },
    { id: 'locales', value: LOCALES.length },
  ] as const;

  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: 'Ignacio Figueroa',
      description: t('subtitle'),
      image: 'https://github.com/figueroaignacio.png',
      sameAs: [
        'https://ignaciofigueroa.dev',
        'https://github.com/figueroaignacio',
        'https://www.linkedin.com/in/figueroa-ignacio/',
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      <section className="min-h-svh px-6 py-16">
        <div className="mx-auto max-w-2xl">
          <div className="mb-12 space-y-5">
            <div className="border-border size-16 shrink-0 overflow-hidden rounded-lg border">
              <Image
                src="https://github.com/figueroaignacio.png"
                alt="Ignacio Figueroa"
                width={64}
                height={64}
                priority
                className="size-full object-cover"
              />
            </div>
            <div className="pt-1">
              <p className="text-muted-foreground mb-1 font-mono text-xs">{t('eyebrow')}</p>
              <h1 className="font-heading text-foreground text-[1.625rem] leading-[1.2] font-semibold tracking-[-0.03em] lg:text-[1.75rem]">
                Ignacio Figueroa
              </h1>
              <p className="text-muted-strong mt-2 text-base leading-relaxed">{t('role')}</p>
            </div>
          </div>
          <Separator className="mb-10" />

          <div className="text-foreground/80 mb-10 flex flex-col gap-4 text-[15px] leading-relaxed">
            <p>{t('content1')}</p>
            <p>{t('content2')}</p>
            <p>{t('content3')}</p>
            <p>{t('content4')}</p>
          </div>

          <div
            className="bg-card mb-14 grid grid-cols-4 divide-x overflow-hidden rounded-lg shadow-sm max-sm:grid-cols-2 max-sm:divide-y"
            role="list"
            aria-label={t('statsLabel')}
          >
            {stats.map((s) => (
              <div key={s.id} className="px-4 py-5 text-center" role="listitem">
                <div className="text-foreground mb-1 font-serif text-2xl tracking-tight">
                  {s.value}
                </div>
                <div className="text-muted-foreground font-mono text-xs">{t(`stats.${s.id}`)}</div>
              </div>
            ))}
          </div>

          <nav className="border-border border-t pt-5" aria-label={t('profilesLabel')}>
            {PROFILES.map((action) => (
              <a
                key={action.href}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className="border-border group flex items-center justify-between border-b py-3 last:border-b-0"
              >
                <span className="flex items-center gap-3">
                  <Badge
                    variant="outline"
                    className="bg-muted text-muted-foreground font-mono text-xs"
                  >
                    {t(`profiles.${action.id}`)}
                  </Badge>
                  <span className="text-muted-foreground group-hover:text-foreground text-sm transition-colors">
                    {action.label}
                  </span>
                </span>
                <span className="text-muted-foreground/40 text-xs" aria-hidden="true">
                  ↗
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}
