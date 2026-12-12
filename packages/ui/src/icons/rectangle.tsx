import * as React from 'react';

export type RectangleIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function RectangleIcon({ size = 24, strokeWidth = 2, ...props }: RectangleIconProps) {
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
      <rect x="3" y="6" width="18" height="12" rx="4.5" />
    </svg>
  );
}
