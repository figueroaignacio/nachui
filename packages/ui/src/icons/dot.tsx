import * as React from 'react';

export type DotIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function DotIcon({ size = 24, strokeWidth = 2, ...props }: DotIconProps) {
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
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="1" />
    </svg>
  );
}
