import * as React from 'react';

export type TrashIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function TrashIcon({ size = 24, strokeWidth = 2, ...props }: TrashIconProps) {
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
      <path d="M5 7h14" />
      <path d="M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7" />
      <path d="M6.5 7l.7 10.5a3 3 0 0 0 3 2.5h3.6a3 3 0 0 0 3-2.5L17.5 7" />
    </svg>
  );
}
