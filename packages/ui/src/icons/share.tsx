import * as React from 'react';

export type ShareIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ShareIcon({ size = 24, strokeWidth = 2, ...props }: ShareIconProps) {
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
      <circle cx="17" cy="6" r="2.5" />
      <circle cx="7" cy="12" r="2.5" />
      <circle cx="17" cy="18" r="2.5" />
      <path d="M9.1 10.7l5.8-3.4" />
      <path d="M9.1 13.3l5.8 3.4" />
    </svg>
  );
}
