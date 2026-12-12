import * as React from 'react';

export type TagIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function TagIcon({ size = 24, strokeWidth = 2, ...props }: TagIconProps) {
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
      <path d="M3.5 6a2.5 2.5 0 0 1 2.5-2.5h4.2a2 2 0 0 1 1.4.6l7.6 7.6a2.5 2.5 0 0 1 0 3.5l-4 4a2.5 2.5 0 0 1-3.5 0L4.1 11.6a2 2 0 0 1-.6-1.4Z" />
      <path d="M8 8h.01" />
    </svg>
  );
}
