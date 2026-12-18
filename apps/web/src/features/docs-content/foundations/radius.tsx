import { cn } from '@nachui/ui/lib/cn';

import { baseRadius, type Locale } from './theme';
import { radiusScale } from './tokens';

const radiusCopy = {
  en: {
    'rounded-sm': 'Menu items, tooltip',
    'rounded-md': 'Buttons, inputs, popovers, toasts',
    'rounded-lg': 'Cards, dialogs',
    'rounded-xl': 'Outermost shells: a standalone prompt input, the frame',
    'rounded-2xl': 'Drawers and large sheets',
  },
  es: {
    'rounded-sm': 'Ítems de menú, tooltip',
    'rounded-md': 'Botones, inputs, popovers, toasts',
    'rounded-lg': 'Cards, diálogos',
    'rounded-xl': 'Solo la pieza más externa: un prompt input suelto, el frame',
    'rounded-2xl': 'Drawers y paneles grandes',
  },
} as const;

const classes = {
  'rounded-sm': 'rounded-sm',
  'rounded-md': 'rounded-md',
  'rounded-lg': 'rounded-lg',
  'rounded-xl': 'rounded-xl',
  'rounded-2xl': 'rounded-2xl',
} as const;

export function RadiusScale({ locale = 'en' }: { locale?: Locale }) {
  const t = radiusCopy[locale];
  const steps = radiusScale(baseRadius);

  return (
    <div className="my-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
      {steps.map((step) => (
        <div key={step.utility} className="flex flex-col gap-3">
          <div className="bg-surface-muted flex aspect-square items-center justify-center rounded-lg p-4 shadow-xs">
            <div
              className={cn('border-foreground/70 bg-card size-full border', classes[step.utility])}
            />
          </div>
          <div className="space-y-0.5">
            <div className="text-foreground font-mono text-[13px] font-medium">{step.utility}</div>
            <div className="text-muted-foreground font-mono text-xs tabular-nums">
              {step.factor}x · {Math.round(step.px)}px
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed">{t[step.utility]}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

const nestingCopy = {
  en: {
    good: 'Inner radius smaller than the outer one',
    bad: 'Same radius inside and out',
    title: 'Plan',
    item: 'Pro',
  },
  es: {
    good: 'Radio interior menor que el exterior',
    bad: 'El mismo radio adentro y afuera',
    title: 'Plan',
    item: 'Pro',
  },
} as const;

function NestedCard({ inner, title, item }: { inner: string; title: string; item: string }) {
  return (
    <div className="bg-card w-full max-w-64 rounded-lg p-2 shadow-sm">
      <div className="text-muted-foreground px-2 pt-1 pb-2 text-xs font-medium">{title}</div>
      <div className={cn('bg-muted text-foreground px-3 py-2 text-sm font-medium', inner)}>
        {item}
      </div>
    </div>
  );
}

export function RadiusNesting({ locale = 'en' }: { locale?: Locale }) {
  const t = nestingCopy[locale];

  return (
    <div className="my-8 grid gap-3 sm:grid-cols-2">
      <figure className="bg-surface-muted flex flex-col items-center gap-4 rounded-lg p-6 shadow-xs">
        <NestedCard inner="rounded-sm" title={t.title} item={t.item} />
        <figcaption className="text-muted-foreground text-center text-xs">
          <span className="text-success-text font-medium">rounded-lg › rounded-sm</span>
          <br />
          {t.good}
        </figcaption>
      </figure>
      <figure className="bg-surface-muted flex flex-col items-center gap-4 rounded-lg p-6 shadow-xs">
        <NestedCard inner="rounded-lg" title={t.title} item={t.item} />
        <figcaption className="text-muted-foreground text-center text-xs">
          <span className="text-destructive-text font-medium">rounded-lg › rounded-lg</span>
          <br />
          {t.bad}
        </figcaption>
      </figure>
    </div>
  );
}
