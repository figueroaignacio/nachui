import * as React from 'react';

export type XCircleIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function XCircleIcon({ size = 24, strokeWidth = 2, ...props }: XCircleIconProps) {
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
      <circle cx="12" cy="12" r="8" />
      <path d="M14.5 9.5l-5 5" />
      <path d="M9.5 9.5l5 5" />
    </svg>
  );
}
