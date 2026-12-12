import * as React from 'react';

export type MusicIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function MusicIcon({ size = 24, strokeWidth = 2, ...props }: MusicIconProps) {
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
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="17" cy="16" r="2.5" />
      <path d="M8.5 18V7.7a2 2 0 0 1 1.5-1.9l7-1.9a2 2 0 0 1 2.5 1.9V16" />
    </svg>
  );
}
