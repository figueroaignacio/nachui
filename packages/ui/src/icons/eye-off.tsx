import * as React from 'react';

export type EyeOffIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function EyeOffIcon({ size = 24, strokeWidth = 2, ...props }: EyeOffIconProps) {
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
      <path d="M4 4l16 16" />
      <path d="M10.3 5.7c.6-.1 1.1-.2 1.7-.2 3.6 0 6.5 2.4 8.5 6.5-.5 1-1 1.9-1.7 2.7" />
      <path d="M7.2 7.2C5.6 8.4 4.4 10 3.5 12c2 4.1 4.9 6.5 8.5 6.5 1.8 0 3.4-.6 4.8-1.7" />
      <path d="M13.8 13.8a2.5 2.5 0 0 1-3.6-3.6" />
    </svg>
  );
}
