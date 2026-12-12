import * as React from 'react';

export type UsersFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function UsersFilledIcon({ size = 24, strokeWidth = 2, ...props }: UsersFilledIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path fillRule="evenodd" d="M6 8.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0Z" />
      <path fillRule="evenodd" d="M3 19.5c.8-3 3.4-5 6.5-5s5.7 2 6.5 5Z" />
      <path fillRule="evenodd" d="M16.5 5.3a3.5 3.5 0 0 1 0 6.4Z" />
      <path fill="none" d="M18 15c1.4.8 2.4 2.4 2.8 4.5" />
    </svg>
  );
}
