import * as React from 'react';

export type UserCircleIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function UserCircleIcon({ size = 24, strokeWidth = 2, ...props }: UserCircleIconProps) {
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
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="9" r="3" />
      <path d="M6.1 18.8c1.2-2 3.4-3.3 5.9-3.3s4.7 1.3 5.9 3.3" />
    </svg>
  );
}
