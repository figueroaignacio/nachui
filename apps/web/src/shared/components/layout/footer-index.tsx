'use client';

import { cn } from '@nachui/ui/lib/cn';
import { useInView } from 'motion/react';
import * as React from 'react';

import { FocusLetters } from '@/components/common/focus-letters';
import { Link } from '@/i18n/navigation';
import { focusRing } from '@/lib/styles';

const STEP_MS = 760;

export interface FooterLink {
  title: string;
  href: string;
  count?: number;
}

export function FooterIndex({ label, links }: { label: string; links: FooterLink[] }) {
  const ref = React.useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [lit, setLit] = React.useState<number | null>(null);
  const [touched, setTouched] = React.useState(false);

  React.useEffect(() => {
    if (!inView || touched || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let step = 0;
    const timer = setInterval(() => {
      setLit(step < links.length ? step : null);
      if (step === links.length) clearInterval(timer);
      step += 1;
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [inView, touched, links.length]);

  const focusOn = (index: number) => {
    setTouched(true);
    setLit(index);
  };

  return (
    <nav ref={ref} aria-label={label}>
      <ul
        onPointerLeave={() => touched && setLit(null)}
        className="font-heading my-8 flex flex-col items-center justify-center gap-x-[0.42em] text-[12cqi] leading-[1.16] font-semibold tracking-[-0.04em] @2xl:my-16 @2xl:flex-row @2xl:flex-wrap @2xl:text-[min(6.8cqi,6.5rem)] @2xl:leading-[1.12]"
      >
        {links.map((link, index) => (
          <li key={link.href}>
            <Link
              href={link.href}
              onPointerEnter={() => focusOn(index)}
              onFocus={() => focusOn(index)}
              onBlur={() => setLit(null)}
              className={cn(
                'text-foreground relative block whitespace-nowrap transition-[opacity,filter] duration-300 motion-reduce:transition-none',
                lit !== null &&
                  lit !== index &&
                  'opacity-40 motion-safe:blur-[3px] motion-safe:@2xl:blur-[5px]',
                focusRing,
              )}
            >
              <span className="sr-only">{link.title}</span>
              <FocusLetters text={link.title} active={lit === index} />
              {link.count !== undefined && (
                <span className="text-muted-foreground absolute start-full top-[0.9em] ms-1 font-sans text-sm leading-none font-medium tracking-normal">
                  {link.count}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
