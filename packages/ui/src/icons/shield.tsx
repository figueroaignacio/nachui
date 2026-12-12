import * as React from 'react';

export type ShieldIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ShieldIcon({ size = 24, strokeWidth = 2, ...props }: ShieldIconProps) {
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
      <path d="M5 7.6a1.5 1.5 0 0 1 1-1.4l5.2-2.4a2 2 0 0 1 1.6 0l5.2 2.4a1.5 1.5 0 0 1 1 1.4V12c0 4.3-3.2 7.3-6.4 8.4a2 2 0 0 1-1.2 0C8.2 19.3 5 16.3 5 12Z" />
      <path d="M9.2 12.2l2 2 3.8-3.9" />
    </svg>
  );
}
