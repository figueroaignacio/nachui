import * as React from 'react';

export type BoldIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function BoldIcon({ size = 24, strokeWidth = 2, ...props }: BoldIconProps) {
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
      <path d="M7 7a2 2 0 0 1 2-2h3.5a3.5 3.5 0 0 1 0 7H7Z" />
      <path d="M7 12h6.5a3.5 3.5 0 0 1 0 7H9a2 2 0 0 1-2-2Z" />
    </svg>
  );
}
