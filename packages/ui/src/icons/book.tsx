import * as React from 'react';

export type BookIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function BookIcon({ size = 24, strokeWidth = 2, ...props }: BookIconProps) {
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
      <path d="M5 18.5V7a4 4 0 0 1 4-4h9a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7.5a2.5 2.5 0 0 1 0-5H19" />
    </svg>
  );
}
