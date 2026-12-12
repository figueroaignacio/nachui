import * as React from 'react';

export type RocketIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function RocketIcon({ size = 24, strokeWidth = 2, ...props }: RocketIconProps) {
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
      <path d="M12 3.5c2.8 1.9 4.5 5.1 4.5 8.8V16a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-3.7c0-3.7 1.7-6.9 4.5-8.8Z" />
      <path d="M7.5 12.5 5 14.6a1.5 1.5 0 0 0-.5 1.1V19l3-1.5" />
      <path d="M16.5 12.5l2.5 2.1a1.5 1.5 0 0 1 .5 1.1V19l-3-1.5" />
      <circle cx="12" cy="10" r="1.5" />
      <path d="M10.5 20.5h3" />
    </svg>
  );
}
