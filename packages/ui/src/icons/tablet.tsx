import * as React from 'react';

export type TabletIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function TabletIcon({ size = 24, strokeWidth = 2, ...props }: TabletIconProps) {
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
      <rect x="4" y="3" width="16" height="18" rx="4" />
      <path d="M11 17.5h2" />
    </svg>
  );
}
