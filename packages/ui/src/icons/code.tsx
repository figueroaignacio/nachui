import * as React from 'react';

export type CodeIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CodeIcon({ size = 24, strokeWidth = 2, ...props }: CodeIconProps) {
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
      <path d="M7.5 8.5L4 12l3.5 3.5" />
      <path d="M16.5 8.5L20 12l-3.5 3.5" />
      <path d="M13.5 5.5l-3 13" />
    </svg>
  );
}
