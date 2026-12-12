import * as React from 'react';

export type SeparatorHorizontalIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function SeparatorHorizontalIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: SeparatorHorizontalIconProps) {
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
      <path d="M4 12h16" />
      <path d="M7 8l5-5 5 5" />
      <path d="M7 16l5 5 5-5" />
    </svg>
  );
}
