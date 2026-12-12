import * as React from 'react';

export type ServerIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ServerIcon({ size = 24, strokeWidth = 2, ...props }: ServerIconProps) {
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
      <rect x="3.5" y="4" width="17" height="6" rx="3" />
      <rect x="3.5" y="14" width="17" height="6" rx="3" />
      <path d="M7.5 7h.01" />
      <path d="M7.5 17h.01" />
    </svg>
  );
}
