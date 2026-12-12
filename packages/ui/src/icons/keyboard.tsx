import * as React from 'react';

export type KeyboardIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function KeyboardIcon({ size = 24, strokeWidth = 2, ...props }: KeyboardIconProps) {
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
      <rect x="3" y="5.5" width="18" height="13" rx="4" />
      <path d="M6.5 10h.01" />
      <path d="M10 10h.01" />
      <path d="M14 10h.01" />
      <path d="M17.5 10h.01" />
      <path d="M8 14h8" />
    </svg>
  );
}
