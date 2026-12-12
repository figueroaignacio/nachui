import * as React from 'react';

export type LoaderIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function LoaderIcon({ size = 24, strokeWidth = 2, ...props }: LoaderIconProps) {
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
      <path d="M20 12a8 8 0 1 1-8-8" />
    </svg>
  );
}
