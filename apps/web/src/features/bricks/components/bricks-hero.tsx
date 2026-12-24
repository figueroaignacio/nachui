import { ScrollFade } from '@/components/scroll-fade';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { BRICK_CATEGORIES, type BrickSlug } from '../lib/bricks-registry';

interface BricksHeroProps {
  activeSlug?: BrickSlug;
}

export function BricksHero({ activeSlug }: BricksHeroProps) {
  const t = useTranslations('sections.bricks');
  const title = activeSlug ? t(`pages.${activeSlug}.title`) : t('title');
  const description = activeSlug ? t(`pages.${activeSlug}.description`) : t('description');

  return (
    <section className="bg-background relative pt-8 pb-0 sm:pt-12">
      <div className="max-w-2xl pb-6">
        <h1 className="font-heading text-foreground text-[1.625rem] leading-[1.2] font-semibold tracking-[-0.03em] lg:text-[1.75rem]">
          {title}
        </h1>
        <p className="text-muted-strong mt-3 text-base leading-relaxed">{description}</p>
      </div>

      <nav aria-label={t('categories')} className="border-border bleed-x border-b">
        <div className="flex items-center justify-between">
          <ScrollFade className="hide-scrollbar flex items-center gap-0 overflow-x-auto">
            {BRICK_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/bricks/${category.slug}`}
                aria-current={activeSlug === category.slug ? 'page' : undefined}
                className={
                  activeSlug === category.slug
                    ? 'border-foreground text-foreground -mb-px border-b-2 px-4 pb-3 font-mono text-[13px] font-medium whitespace-nowrap'
                    : 'text-muted-foreground hover:text-foreground px-4 pb-3 font-mono text-[13px] whitespace-nowrap transition-colors'
                }
              >
                {t(`pages.${category.slug}.name`)}
              </Link>
            ))}
          </ScrollFade>

          {activeSlug && (
            <Link
              href="/bricks"
              className="text-muted-foreground hover:text-foreground hidden pb-3 font-mono text-[13px] whitespace-nowrap transition-colors sm:block"
            >
              {t('browseAll')}
            </Link>
          )}
        </div>
      </nav>
    </section>
  );
}
