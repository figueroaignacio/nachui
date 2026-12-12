import * as React from 'react';

export type HomeIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function HomeIcon({ size = 24, strokeWidth = 2, ...props }: HomeIconProps) {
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
      <path d="M4.5 11a2.5 2.5 0 0 1 .9-1.9l5-4.3a2.5 2.5 0 0 1 3.2 0l5 4.3a2.5 2.5 0 0 1 .9 1.9v6.5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3Z" />
      <path d="M10 16.5h4" />
    </svg>
  );
}
