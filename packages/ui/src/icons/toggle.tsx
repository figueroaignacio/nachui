import * as React from 'react';

export type ToggleIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ToggleIcon({ size = 24, strokeWidth = 2, ...props }: ToggleIconProps) {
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
      <rect x="3" y="6" width="18" height="12" rx="6" />
      <circle cx="15" cy="12" r="2.5" />
    </svg>
  );
}
