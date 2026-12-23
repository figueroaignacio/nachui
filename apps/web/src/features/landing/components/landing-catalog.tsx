import { ArrowRightIcon } from '@nachui/ui/icons/arrow-right';
import { cn } from '@nachui/ui/lib/cn';
import { useTranslations } from 'next-intl';

import { CATALOG_FAMILIES } from '@/features/catalog/lib/catalog';
import { ICON_CATALOG } from '@/features/icons/lib/icons';
import { THEME_PRESETS } from '@/features/themes/lib/presets';
import { Link } from '@/i18n/navigation';
import { getDocsSections } from '@/lib/docs-navigation';

const focusRing =
  'focus-visible:ring-ring rounded-sm focus-visible:ring-2 focus-visible:outline-none';

export function LandingCatalog() {
  const t = useTranslations('sections.home.catalog');
  const sections = getDocsSections(useTranslations('docs'));
  const more = [
    { href: '/docs/elements/icons', label: t('icons', { count: ICON_CATALOG.length }) },
    { href: '/themes', label: t('themes', { count: THEME_PRESETS.length }) },
  ];

  return (
    <div className="divide-border border-border mx-auto w-full max-w-[70rem] divide-y border-t">
      {CATALOG_FAMILIES.map((id) => {
        const section = sections.find((candidate) => candidate.id === id);
        if (!section) return null;
        return (
          <section
            key={id}
            aria-labelledby={`landing-${id}`}
            className="grid gap-x-10 gap-y-1.5 py-5 md:grid-cols-[11.25rem_minmax(0,1fr)] md:py-6.5"
          >
            <h2 id={`landing-${id}`} className="text-foreground text-sm font-medium md:leading-8.5">
              {section.title}{' '}
              <span className="text-muted-foreground font-normal tabular-nums">
                {section.items.length}
              </span>
            </h2>
            <ul className="font-heading text-muted-foreground flex flex-wrap gap-x-3 text-base leading-7 font-medium tracking-[-0.015em] md:gap-x-4.5 md:text-[21px] md:leading-8.5">
              {section.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'hover:text-foreground whitespace-nowrap transition-colors',
                      focusRing,
                    )}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <div className="flex flex-wrap gap-x-7 pt-3">
        {more.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'text-foreground inline-flex min-h-11 items-center gap-2 text-[15px] font-medium',
              focusRing,
            )}
          >
            {link.label}
            <ArrowRightIcon size={15} aria-hidden="true" className="rtl:-scale-x-100" />
          </Link>
        ))}
      </div>
    </div>
  );
}
