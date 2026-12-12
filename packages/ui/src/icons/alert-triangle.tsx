import * as React from 'react';

export type AlertTriangleIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function AlertTriangleIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: AlertTriangleIconProps) {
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
      <path d="M10.3 5.2a2 2 0 0 1 3.4 0l6.6 11.5a2 2 0 0 1-1.7 3H5.4a2 2 0 0 1-1.7-3Z" />
      <path d="M12 9.5v3" />
      <path d="M12 16h.01" />
    </svg>
  );
}
