import * as React from 'react';

export type MegaphoneIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function MegaphoneIcon({ size = 24, strokeWidth = 2, ...props }: MegaphoneIconProps) {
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
      <path d="M3.5 11a2 2 0 0 1 2-2h2l7-3.9a1 1 0 0 1 1.5.9v12a1 1 0 0 1-1.5.9l-7-3.9h-2a2 2 0 0 1-2-2Z" />
      <path d="M19.5 9.5a3.5 3.5 0 0 1 0 5" />
      <path d="M7.5 15v3.5a1.5 1.5 0 0 0 1.5 1.5h1.5" />
    </svg>
  );
}
