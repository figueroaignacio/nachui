import * as React from 'react';

export type EyeIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function EyeIcon({ size = 24, strokeWidth = 2, ...props }: EyeIconProps) {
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
      <path d="M3.5 12C5.5 7.9 8.4 5.5 12 5.5s6.5 2.4 8.5 6.5c-2 4.1-4.9 6.5-8.5 6.5S5.5 16.1 3.5 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}
