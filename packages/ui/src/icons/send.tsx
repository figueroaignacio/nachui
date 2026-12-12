import * as React from 'react';

export type SendIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function SendIcon({ size = 24, strokeWidth = 2, ...props }: SendIconProps) {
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
      <path d="M19.5 4.5L11 13" />
      <path d="M19.7 5.5L14.9 18.5A1 1 0 0 1 13.1 18.5L11.1 13.2A0.5 0.5 0 0 0 10.8 12.9L5.5 10.9A1 1 0 0 1 5.5 9.1L18.5 4.3A1 1 0 0 1 19.7 5.5Z" />
    </svg>
  );
}
