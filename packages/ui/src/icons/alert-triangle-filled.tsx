import * as React from 'react';

export type AlertTriangleFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function AlertTriangleFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: AlertTriangleFilledIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M10.3 5.2a2 2 0 0 1 3.4 0l6.6 11.5a2 2 0 0 1-1.7 3H5.4a2 2 0 0 1-1.7-3ZM10 9.2L10 11.8A2 2 0 0 0 12 13.8A2 2 0 0 0 14 11.8L14 9.2A2 2 0 0 0 12 7.2A2 2 0 0 0 10 9.2ZM10 16.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z"
      />
    </svg>
  );
}
