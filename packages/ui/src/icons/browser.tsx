import * as React from 'react';

export type BrowserIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function BrowserIcon({ size = 24, strokeWidth = 2, ...props }: BrowserIconProps) {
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
      <rect x="3" y="4.5" width="18" height="15" rx="4.5" />
      <path d="M3 11.5h18" />
      <path d="M7 8h.01" />
      <path d="M10 8h.01" />
    </svg>
  );
}
