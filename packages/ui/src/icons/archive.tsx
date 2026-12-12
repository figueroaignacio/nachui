import * as React from 'react';

export type ArchiveIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ArchiveIcon({ size = 24, strokeWidth = 2, ...props }: ArchiveIconProps) {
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
      <rect x="3.5" y="4" width="17" height="5" rx="2.5" />
      <path d="M5 9v7.5a3.5 3.5 0 0 0 3.5 3.5h7a3.5 3.5 0 0 0 3.5-3.5V9" />
      <path d="M10 13h4" />
    </svg>
  );
}
