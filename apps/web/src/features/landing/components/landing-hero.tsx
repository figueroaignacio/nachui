import type { CSSProperties, ReactNode } from 'react';
import { useTranslations } from 'next-intl';

import { HeroActions } from './hero-actions';

const delay = (value: string) => ({ '--e': value }) as CSSProperties;

const soft = (chunks: ReactNode) => <span className="text-muted-foreground">{chunks}</span>;

export function LandingHero() {
  const t = useTranslations('sections.home');

  return (
    <section className="mx-auto w-full max-w-[36rem] pt-36 pb-16 md:pt-44 md:pb-20">
      <h1 className="hero-rise font-heading text-foreground text-[1.75rem] leading-[1.2] font-semibold tracking-[-0.035em] text-balance md:text-[2.125rem]">
        {t.rich('headline', { soft })}
      </h1>
      <p
        style={delay('90ms')}
        className="hero-rise text-muted-strong mt-4 text-[15px] leading-relaxed text-pretty md:text-base"
      >
        {t('description')}
      </p>
      <div style={delay('180ms')} className="hero-rise">
        <HeroActions start={t('actions.start')} browse={t('actions.browse')} />
      </div>
    </section>
  );
}
