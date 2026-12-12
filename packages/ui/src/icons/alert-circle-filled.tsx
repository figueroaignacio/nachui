import * as React from 'react';

export type AlertCircleFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function AlertCircleFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: AlertCircleFilledIconProps) {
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
        d="M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM10 7.5L10 12A2 2 0 0 0 12 14A2 2 0 0 0 14 12L14 7.5A2 2 0 0 0 12 5.5A2 2 0 0 0 10 7.5ZM10 16.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z"
      />
    </svg>
  );
}
