import * as React from 'react';

export type ImageIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ImageIcon({ size = 24, strokeWidth = 2, ...props }: ImageIconProps) {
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
      <rect x="3.5" y="4.5" width="17" height="15" rx="4.5" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M4 16.5l3.6-3a2 2 0 0 1 2.6 0l5.3 4.8" />
    </svg>
  );
}
