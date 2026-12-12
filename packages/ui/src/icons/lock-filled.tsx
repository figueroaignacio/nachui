import * as React from 'react';

export type LockFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function LockFilledIcon({ size = 24, strokeWidth = 2, ...props }: LockFilledIconProps) {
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
      <path
        fillRule="evenodd"
        d="M9 10.5h6a4 4 0 0 1 4 4v2a4 4 0 0 1 -4 4h-6a4 4 0 0 1 -4 -4v-2a4 4 0 0 1 4 -4ZM10 15.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z"
      />
      <path fill="none" d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </svg>
  );
}
