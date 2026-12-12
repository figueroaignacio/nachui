import * as React from 'react';

export type SquareIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function SquareIcon({ size = 24, strokeWidth = 2, ...props }: SquareIconProps) {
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
    </svg>
  );
}
