import * as React from 'react';

export type RepeatIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function RepeatIcon({ size = 24, strokeWidth = 2, ...props }: RepeatIconProps) {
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
      <path d="M16.5 3l3.5 3.5-3.5 3.5" />
      <path d="M20 6.5H8.5A4.5 4.5 0 0 0 4 11v.5" />
      <path d="M7.5 21L4 17.5 7.5 14" />
      <path d="M4 17.5h11.5a4.5 4.5 0 0 0 4.5-4.5v-.5" />
    </svg>
  );
}
