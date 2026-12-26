import * as React from 'react';
import { BreadcrumbFold, type BreadcrumbFoldProps } from '../lib/breadcrumb-fold';
import { cn } from '../lib/cn';
import { orderFlaps } from '../lib/flap-order';
import { assignRef } from '../lib/overlay';
import { mergeSlotProps, type SlotProps } from '../lib/slot';

type IconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

function ChevronRightIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 7l5 5-5 5" />
    </svg>
  );
}

function MoreHorizontalIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="6" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="18" cy="12" r="1" />
    </svg>
  );
}

type BreadcrumbVariant = 'flaps' | 'plain';

interface BreadcrumbProps extends React.ComponentProps<'nav'> {
  variant?: BreadcrumbVariant;
}

const BreadcrumbRoot = ({ className, variant = 'flaps', ref, ...props }: BreadcrumbProps) => {
  return (
    <nav
      data-slot="breadcrumb"
      data-variant={variant}
      ref={ref}
      aria-label="Breadcrumb"
      className={cn(
        'group/breadcrumb [--flap-edge:color-mix(in_oklab,var(--foreground)_16%,var(--secondary))]',
        className,
      )}
      {...props}
    />
  );
};

const BreadcrumbList = ({ className, children, ref, ...props }: React.ComponentProps<'ol'>) => {
  return (
    <ol
      data-slot="breadcrumb-list"
      ref={ref}
      className={cn(
        'text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm wrap-break-word sm:gap-2.5',
        'group-data-[variant=flaps]/breadcrumb:gap-x-0 group-data-[variant=flaps]/breadcrumb:gap-y-2 group-data-[variant=flaps]/breadcrumb:ps-[15px]',
        className,
      )}
      {...props}
    >
      {orderFlaps(children)}
    </ol>
  );
};

const FLAP = [
  'group-data-[variant=flaps]/breadcrumb:bg-secondary group-data-[variant=flaps]/breadcrumb:relative group-data-[variant=flaps]/breadcrumb:z-(--flap) group-data-[variant=flaps]/breadcrumb:-ms-[15px] group-data-[variant=flaps]/breadcrumb:h-9 group-data-[variant=flaps]/breadcrumb:max-w-full',
  'group-data-[variant=flaps]/breadcrumb:rounded-s-md group-data-[variant=flaps]/breadcrumb:rounded-e-[18px] group-data-[variant=flaps]/breadcrumb:ps-[29px] group-data-[variant=flaps]/breadcrumb:pe-4 group-data-[variant=flaps]/breadcrumb:shadow-[0_0_0_1px_var(--flap-edge)] group-data-[variant=flaps]/breadcrumb:first:ps-4',
  'group-data-[variant=flaps]/breadcrumb:has-aria-[current=page]:bg-primary group-data-[variant=flaps]/breadcrumb:has-aria-[current=page]:text-primary-foreground group-data-[variant=flaps]/breadcrumb:has-aria-[current=page]:shadow-none group-data-[variant=flaps]/breadcrumb:has-aria-[current=page]:font-medium',
  'group-data-[variant=flaps]/breadcrumb:has-focus-visible:ring-ring group-data-[variant=flaps]/breadcrumb:has-focus-visible:ring-2 group-data-[variant=flaps]/breadcrumb:[&>button]:after:absolute group-data-[variant=flaps]/breadcrumb:[&>button]:after:inset-0',
];

const LINK =
  'hover:text-foreground focus-visible:ring-ring rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none group-data-[variant=flaps]/breadcrumb:min-w-0 group-data-[variant=flaps]/breadcrumb:truncate group-data-[variant=flaps]/breadcrumb:after:absolute group-data-[variant=flaps]/breadcrumb:after:inset-0 group-data-[variant=flaps]/breadcrumb:focus-visible:ring-0';

const BreadcrumbItem = ({ className, ref, ...props }: React.ComponentProps<'li'>) => {
  return (
    <li
      data-slot="breadcrumb-item"
      ref={ref}
      className={cn('inline-flex items-center gap-1.5', FLAP, className)}
      {...props}
    />
  );
};

type BreadcrumbLinkProps = React.ComponentProps<'a'> & {
  children: React.ReactNode;
};

const BreadcrumbLink = ({ className, children, ref, ...props }: BreadcrumbLinkProps) => {
  const isLinkComponent =
    React.isValidElement(children) &&
    (typeof children.type === 'function' || typeof children.type === 'object');

  if (isLinkComponent) {
    const childProps = children.props as SlotProps & { ref?: React.Ref<HTMLAnchorElement> };
    const childRef = childProps.ref;
    return React.cloneElement(children as React.ReactElement<SlotProps>, {
      ...mergeSlotProps(
        {
          ...props,
          className: cn(LINK, className),
        },
        childProps,
      ),
      ref:
        ref || childRef
          ? (node: HTMLAnchorElement | null) => {
              assignRef(ref, node);
              assignRef(childRef, node);
            }
          : undefined,
    });
  }

  return (
    <a data-slot="breadcrumb-link" ref={ref} className={cn(LINK, className)} {...props}>
      {children}
    </a>
  );
};

const BreadcrumbPage = ({ className, ref, ...props }: React.ComponentProps<'span'>) => {
  return (
    <span
      data-slot="breadcrumb-page"
      ref={ref}
      aria-current="page"
      className={cn(
        'text-foreground font-normal group-data-[variant=flaps]/breadcrumb:min-w-0 group-data-[variant=flaps]/breadcrumb:truncate group-data-[variant=flaps]/breadcrumb:font-medium group-data-[variant=flaps]/breadcrumb:text-inherit',
        className,
      )}
      {...props}
    />
  );
};

const BreadcrumbSeparator = ({
  children,
  className,
  ref,
  ...props
}: React.ComponentProps<'li'>) => {
  return (
    <li
      data-slot="breadcrumb-separator"
      ref={ref}
      role="presentation"
      aria-hidden="true"
      className={cn('group-data-[variant=flaps]/breadcrumb:hidden [&>svg]:size-3.5', className)}
      {...props}
    >
      {children ?? <ChevronRightIcon size={14} className="size-3.5" />}
    </li>
  );
};

type BreadcrumbEllipsisProps = React.ComponentProps<'span'> & {
  label?: string;
};

const BreadcrumbEllipsis = ({
  className,
  label = 'Show hidden pages',
  ref,
  ...props
}: BreadcrumbEllipsisProps) => {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      ref={ref}
      className={cn('flex size-9 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" size={16} />
      <span className="sr-only">{label}</span>
    </span>
  );
};

BreadcrumbRoot.displayName = 'Breadcrumb';

const Breadcrumb = Object.assign(BreadcrumbRoot, {
  List: BreadcrumbList,
  Item: BreadcrumbItem,
  Link: BreadcrumbLink,
  Page: BreadcrumbPage,
  Separator: BreadcrumbSeparator,
  Ellipsis: BreadcrumbEllipsis,
  Fold: BreadcrumbFold,
});

export { Breadcrumb };
export type {
  BreadcrumbEllipsisProps,
  BreadcrumbFoldProps,
  BreadcrumbLinkProps,
  BreadcrumbProps,
  BreadcrumbVariant,
};
