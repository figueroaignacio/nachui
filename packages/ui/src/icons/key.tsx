import * as React from 'react';

export type KeyIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function KeyIcon({ size = 24, strokeWidth = 2, ...props }: KeyIconProps) {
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
      <circle cx="8" cy="16" r="4" />
      <path d="M10.8 13.2 19 5l2 2" />
      <path d="M15.5 8.5l2 2" />
    </svg>
  );
}
