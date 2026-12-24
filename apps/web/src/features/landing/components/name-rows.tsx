'use client';

import { ArrowRightIcon } from '@nachui/ui/icons/arrow-right';
import { PlayFilledIcon } from '@nachui/ui/icons/play-filled';
import { cn } from '@nachui/ui/lib/cn';
import { useInView } from 'motion/react';
import { useTranslations } from 'next-intl';
import * as React from 'react';

import { Link } from '@/i18n/navigation';

import { centeredProgress, splitRows } from '../lib/name-rows';

const ROWS = 8;
const TOUR = [3, 5, 1, 4, 0, 6, 2, 7];
const TOUR_STOPS = [0.5, 0.36, 0.62];
const TOUR_MS = 2800;
const COPIES = [0, 1];

const focusRing =
  'focus-visible:ring-ring rounded-md focus-visible:ring-2 focus-visible:outline-none';

interface NameLink {
  href: string;
  title: string;
}

interface NameRowsProps {
  names: NameLink[];
  families: { title: string; count: number }[];
}

function PauseGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1.5" />
      <rect x="14" y="5" width="4" height="14" rx="1.5" />
    </svg>
  );
}

function FocusLetters({ text }: { text: string }) {
  return (
    <span aria-hidden="true" className="text-foreground absolute inset-y-0 start-[0.34em]">
      {[...text].map((letter, index) => (
        <span
          key={index}
          style={{ animationDelay: `${index * 22}ms` }}
          className="letter-focus inline-block whitespace-pre"
        >
          {letter}
        </span>
      ))}
    </span>
  );
}

function BlurEdge({ side }: { side: 'start' | 'end' }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-y-0 z-1 w-1/5 motion-reduce:hidden',
        side === 'start'
          ? 'to-island start-0 bg-linear-to-l from-transparent to-90% [--edge:to_left] rtl:bg-linear-to-r rtl:[--edge:to_right]'
          : 'to-island end-0 bg-linear-to-r from-transparent to-90% [--edge:to_right] rtl:bg-linear-to-l rtl:[--edge:to_left]',
      )}
    >
      <div className="absolute inset-0 mask-[linear-gradient(var(--edge),transparent,#000_40%)] backdrop-blur-[2px]" />
      <div className="absolute inset-0 mask-[linear-gradient(var(--edge),transparent_35%,#000_80%)] backdrop-blur-[7px]" />
    </div>
  );
}

function rowAnimations(root: HTMLElement | null): Animation[] {
  return [...(root?.querySelectorAll('[data-row]') ?? [])].flatMap((row) => row.getAnimations());
}

export function NameRows({ names, families }: NameRowsProps) {
  const t = useTranslations('sections.home.catalog');
  const rootRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const [playing, setPlaying] = React.useState(true);
  const [held, setHeld] = React.useState(false);
  const [lit, setLit] = React.useState<string | null>(null);
  const turn = React.useRef(0);
  const rows = React.useMemo(() => splitRows(names, ROWS), [names]);
  const running = playing && inView && !held;

  React.useEffect(() => {
    const target = running ? 1 : 0;
    const animations = rowAnimations(rootRef.current);
    let frame = 0;
    const ease = () => {
      let moving = false;
      for (const animation of animations) {
        const next = animation.playbackRate + (target - animation.playbackRate) * 0.12;
        const done = Math.abs(target - next) < 0.01;
        animation.updatePlaybackRate(done ? target : next);
        if (!done) moving = true;
      }
      if (moving) frame = requestAnimationFrame(ease);
    };
    ease();
    return () => cancelAnimationFrame(frame);
  }, [running]);

  React.useEffect(() => {
    if (!running || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const visit = () => {
      const root = rootRef.current;
      if (!root || document.hidden) return;
      const row = root.querySelectorAll('[data-row]')[TOUR[turn.current % ROWS] ?? 0];
      const stop = TOUR_STOPS[turn.current % TOUR_STOPS.length] ?? 0.5;
      const target = root.getBoundingClientRect().left + root.clientWidth * stop;
      turn.current += 1;
      let closest: string | null = null;
      let best = Infinity;
      for (const name of row?.querySelectorAll<HTMLElement>('[data-name]') ?? []) {
        const box = name.getBoundingClientRect();
        const distance = Math.abs(box.left + box.width / 2 - target);
        if (distance < best) {
          best = distance;
          closest = name.dataset.name ?? null;
        }
      }
      setLit(closest);
    };
    const timer = setInterval(visit, TOUR_MS);
    return () => clearInterval(timer);
  }, [running]);

  const hold = (key: string) => {
    setHeld(true);
    setLit(key);
  };

  const release = () => {
    setHeld(false);
    setLit(null);
  };

  const focus = (event: React.FocusEvent<HTMLAnchorElement>, key: string) => {
    const link = event.currentTarget;
    hold(key);
    if (!link.matches(':focus-visible')) return;
    const row = link.closest<HTMLElement>('[data-row]');
    const animation = row?.getAnimations()[0];
    const timing = animation?.effect?.getComputedTiming();
    if (!row || !animation || typeof timing?.duration !== 'number') return;
    const progress = centeredProgress(
      link.offsetLeft + link.offsetWidth / 2,
      rootRef.current?.clientWidth ?? 0,
      row.offsetWidth / 2,
    );
    const share = timing.direction === 'reverse' ? 1 - progress : progress;
    animation.currentTime = Math.min(share, 0.999) * timing.duration + (timing.delay ?? 0);
  };

  return (
    <section aria-label={t('title')} className="-mx-5 pb-16 md:mx-auto md:w-full md:max-w-[36rem]">
      <div
        ref={rootRef}
        onPointerLeave={release}
        onBlur={release}
        className="font-heading relative overflow-clip text-[1.375rem] leading-[2.375rem] font-medium tracking-[-0.025em] motion-reduce:flex motion-reduce:flex-wrap motion-reduce:px-5 md:text-2xl md:leading-10 md:motion-reduce:px-0"
      >
        {rows.map((row, index) => (
          <ul
            key={row[0]?.href ?? index}
            data-row=""
            style={{
              animationDuration: `${100 + ((index * 37) % 50)}s`,
              animationDelay: `${-(index * 17 + 9)}s`,
              animationDirection: index % 2 ? 'reverse' : 'normal',
            }}
            className="name-drift relative flex w-max motion-reduce:contents"
          >
            {COPIES.flatMap((copy) =>
              row.map((name) => {
                const key = `${name.href}-${copy}`;
                return (
                  <li
                    key={key}
                    aria-hidden={copy > 0 || undefined}
                    className={cn(copy > 0 && 'motion-reduce:hidden')}
                  >
                    <Link
                      href={name.href}
                      prefetch={false}
                      data-name={key}
                      tabIndex={copy > 0 ? -1 : undefined}
                      onPointerEnter={(event) => {
                        if (event.pointerType !== 'touch') hold(key);
                      }}
                      onFocus={(event) => focus(event, key)}
                      className={cn(
                        'relative block px-[0.34em] whitespace-nowrap transition-[opacity,filter] duration-300',
                        lit === key ? 'text-transparent' : 'text-muted-foreground/70',
                        lit !== null &&
                          lit !== key &&
                          'motion-safe:opacity-45 motion-safe:blur-[1.8px]',
                        focusRing,
                      )}
                    >
                      {name.title}
                      {lit === key && <FocusLetters text={name.title} />}
                    </Link>
                  </li>
                );
              }),
            )}
          </ul>
        ))}
        <BlurEdge side="start" />
        <BlurEdge side="end" />
      </div>

      <div className="mt-8 flex items-center gap-4 px-5 text-sm whitespace-nowrap md:px-0">
        {families.map((family) => (
          <span key={family.title} className="text-foreground hidden sm:inline">
            {family.title}{' '}
            <span className="text-muted-foreground tabular-nums">{family.count}</span>
          </span>
        ))}
        <button
          type="button"
          aria-label={playing ? t('pause') : t('play')}
          onClick={() => setPlaying((value) => !value)}
          className={cn(
            'text-muted-foreground hover:text-foreground hover:bg-accent -ms-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors motion-reduce:hidden sm:ms-0',
            focusRing,
          )}
        >
          {playing ? <PauseGlyph /> : <PlayFilledIcon size={16} />}
        </button>
        <Link
          href="/components"
          className={cn(
            'text-foreground group ms-auto inline-flex min-h-11 items-center gap-2 font-medium',
            focusRing,
          )}
        >
          {t('all')}
          <ArrowRightIcon
            size={15}
            aria-hidden="true"
            className="ease-snappy transition-transform duration-360 group-hover:translate-x-1 motion-reduce:transition-none rtl:-scale-x-100"
          />
        </Link>
      </div>
    </section>
  );
}
