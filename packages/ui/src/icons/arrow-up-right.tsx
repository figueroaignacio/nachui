import * as React from 'react';

export type ArrowUpRightIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ArrowUpRightIcon({ size = 24, strokeWidth = 2, ...props }: ArrowUpRightIconProps) {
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
      <path d="M6.5 17.5l11-11" />
      <path d="M10.5 6.5h7v7" />
    </svg>
  );
}
