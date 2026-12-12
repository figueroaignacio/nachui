import * as React from 'react';

export type CardsIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CardsIcon({ size = 24, strokeWidth = 2, ...props }: CardsIconProps) {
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
      <rect x="4" y="8" width="12" height="12" rx="3" />
      <path d="M8 8V7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-1" />
    </svg>
  );
}
