import * as React from 'react';

export type DistributeHorizontalIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function DistributeHorizontalIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: DistributeHorizontalIconProps) {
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
      <path d="M4 4v16" />
      <path d="M20 4v16" />
      <rect x="8.5" y="7" width="7" height="10" rx="2.5" />
    </svg>
  );
}
