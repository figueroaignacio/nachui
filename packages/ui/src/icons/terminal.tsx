import * as React from 'react';

export type TerminalIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function TerminalIcon({ size = 24, strokeWidth = 2, ...props }: TerminalIconProps) {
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
      <rect x="3" y="5" width="18" height="14" rx="4.5" />
      <path d="M7.5 8.5l3.5 3.5-3.5 3.5" />
      <path d="M13 15.5h4" />
    </svg>
  );
}
