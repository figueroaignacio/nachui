import * as React from 'react';

export type XCircleFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function XCircleFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: XCircleFilledIconProps) {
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
        d="M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM12 9.17L13.09 8.09A2 2 0 0 1 15.91 10.91L14.83 12L15.91 13.09A2 2 0 0 1 13.09 15.91L12 14.83L10.91 15.91A2 2 0 0 1 8.09 13.09L9.17 12L8.09 10.91A2 2 0 0 1 10.91 8.09L12 9.17Z"
      />
    </svg>
  );
}
