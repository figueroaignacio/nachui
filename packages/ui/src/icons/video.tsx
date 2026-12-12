import * as React from 'react';

export type VideoIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function VideoIcon({ size = 24, strokeWidth = 2, ...props }: VideoIconProps) {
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
      <rect x="3" y="6" width="12" height="12" rx="3" />
      <path d="M15 10.5l4.4-2.7a1 1 0 0 1 1.6.8v6.8a1 1 0 0 1-1.6.8L15 13.5" />
    </svg>
  );
}
