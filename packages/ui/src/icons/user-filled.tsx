import * as React from 'react';

export type UserFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function UserFilledIcon({ size = 24, strokeWidth = 2, ...props }: UserFilledIconProps) {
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
      <path fillRule="evenodd" d="M8.5 8.5a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0Z" />
      <path fillRule="evenodd" d="M5.5 19.5c.8-3 3.4-5 6.5-5s5.7 2 6.5 5Z" />
    </svg>
  );
}
