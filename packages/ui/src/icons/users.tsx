import * as React from 'react';

export type UsersIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function UsersIcon({ size = 24, strokeWidth = 2, ...props }: UsersIconProps) {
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
      <circle cx="9.5" cy="8.5" r="3.5" />
      <path d="M3 19.5c.8-3 3.4-5 6.5-5s5.7 2 6.5 5" />
      <path d="M16.5 5.3a3.5 3.5 0 0 1 0 6.4" />
      <path d="M18 15c1.4.8 2.4 2.4 2.8 4.5" />
    </svg>
  );
}
