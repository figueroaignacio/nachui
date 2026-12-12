import * as React from 'react';

export type ListIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ListIcon({ size = 24, strokeWidth = 2, ...props }: ListIconProps) {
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
      <path d="M5 7h.01" />
      <path d="M9.5 7H19" />
      <path d="M5 12h.01" />
      <path d="M9.5 12H19" />
      <path d="M5 17h.01" />
      <path d="M9.5 17H19" />
    </svg>
  );
}
