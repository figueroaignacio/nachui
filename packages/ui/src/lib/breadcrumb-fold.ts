'use client';

import * as React from 'react';
import { cn } from './cn';
import { flattenChildren, orderFlaps } from './flap-order';

interface LevelProps {
  children?: React.ReactNode;
  'data-slot'?: string;
}

function countLevels(children: React.ReactNode) {
  const levels = flattenChildren(children).filter(
    (child) =>
      React.isValidElement<LevelProps>(child) &&
      child.props.children != null &&
      child.props['data-slot'] !== 'breadcrumb-separator',
  );
  return Math.max(levels.length, 1);
}

export interface BreadcrumbFoldProps extends React.ComponentProps<'li'> {
  label?: string;
}

export function BreadcrumbFold({
  label = 'Show hidden pages',
  className,
  style,
  children,
  ref,
  ...props
}: BreadcrumbFoldProps) {
  const [open, setOpen] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const revealed = React.useRef<{ list: Element; index: number } | null>(null);

  React.useEffect(() => {
    const target = revealed.current;
    revealed.current = null;
    if (!open || !target) return;
    target.list.children[target.index]?.querySelector<HTMLElement>('a[href], button')?.focus();
  }, [open]);

  if (open) {
    const base = Number((style as Record<string, unknown> | undefined)?.['--flap'] ?? 0);
    return orderFlaps(children, base, 1);
  }

  const levels = countLevels(children);

  const unfold = () => {
    const item = buttonRef.current?.closest('li');
    const list = item?.parentElement;
    if (item && list) revealed.current = { list, index: [...list.children].indexOf(item) };
    setOpen(true);
  };

  const dots = React.createElement(
    'svg',
    {
      viewBox: '0 0 24 24',
      fill: 'currentColor',
      'aria-hidden': true,
      className: 'size-4 group-data-[variant=flaps]/breadcrumb:hidden',
    },
    [6, 12, 18].map((cx) => React.createElement('circle', { key: cx, cx, cy: 12, r: 1.5 })),
  );

  const flaps = Array.from({ length: levels }, (_, index) =>
    React.createElement('span', {
      key: index,
      'aria-hidden': true,
      style: { zIndex: levels - index },
      className:
        'bg-secondary group-hover/fold:bg-card relative hidden h-9 w-[39px] rounded-s-md rounded-e-[18px] shadow-[0_0_0_1px_var(--flap-edge)] transition-colors not-first-of-type:-ms-[15px] group-data-[variant=flaps]/breadcrumb:block',
    }),
  );

  return React.createElement(
    'li',
    {
      ref,
      'data-slot': 'breadcrumb-fold',
      style,
      className: cn(
        'inline-flex group-data-[variant=flaps]/breadcrumb:relative group-data-[variant=flaps]/breadcrumb:z-(--flap) group-data-[variant=flaps]/breadcrumb:-ms-[15px]',
        className,
      ),
      ...props,
    },
    React.createElement(
      'button',
      {
        ref: buttonRef,
        type: 'button',
        'aria-label': label,
        'aria-expanded': false,
        onClick: unfold,
        className:
          'group/fold hover:text-foreground focus-visible:ring-ring inline-flex cursor-pointer items-center rounded-sm outline-none group-data-[variant=flaps]/breadcrumb:h-9 group-data-[variant=flaps]/breadcrumb:rounded-s-md group-data-[variant=flaps]/breadcrumb:rounded-e-[18px] focus-visible:ring-2',
      },
      dots,
      flaps,
    ),
  );
}
