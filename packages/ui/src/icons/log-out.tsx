import * as React from 'react';

export type LogOutIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function LogOutIcon({ size = 24, strokeWidth = 2, ...props }: LogOutIconProps) {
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
      <path d="M10 20H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4h2" />
      <path d="M15 7l5 5-5 5" />
      <path d="M20 12H10" />
    </svg>
  );
}
