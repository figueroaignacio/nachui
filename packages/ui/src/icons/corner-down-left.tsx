import * as React from 'react';

export type CornerDownLeftIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CornerDownLeftIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: CornerDownLeftIconProps) {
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
      <path d="M19 4.5v5.5a4.5 4.5 0 0 1-4.5 4.5H5" />
      <path d="M10 9.5l-5 5 5 5" />
    </svg>
  );
}
