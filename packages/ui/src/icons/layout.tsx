import * as React from 'react';

export type LayoutIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function LayoutIcon({ size = 24, strokeWidth = 2, ...props }: LayoutIconProps) {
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
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <path d="M4 9.5h16" />
      <path d="M9.5 9.5V20" />
    </svg>
  );
}
