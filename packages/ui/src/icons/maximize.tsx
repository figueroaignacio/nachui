import * as React from 'react';

export type MaximizeIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function MaximizeIcon({ size = 24, strokeWidth = 2, ...props }: MaximizeIconProps) {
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
      <path d="M13 4h7v7" />
      <path d="M11 20H4v-7" />
      <path d="M20 4l-6 6" />
      <path d="M4 20l6-6" />
    </svg>
  );
}
