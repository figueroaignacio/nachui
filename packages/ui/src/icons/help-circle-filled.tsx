import * as React from 'react';

export type HelpCircleFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function HelpCircleFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: HelpCircleFilledIconProps) {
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
        d="M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM11.63 9.92L11.82 9.21L11.95 9.09L12.11 9.05L12.28 9.11L12.39 9.24L12.42 9.41L12.36 9.57L11.85 9.96L11.4 10.24A2 2 0 0 0 10.97 10.62L10.62 11.02A2 2 0 0 0 10.19 11.81L10.07 12.28A2 2 0 0 0 11.48 14.73A2 2 0 0 0 13.93 13.32L13.94 13.3L13.79 13.47L14.07 13.29A2 2 0 0 0 14.22 13.19L15.24 12.4A2 2 0 0 0 15.88 11.54L16.35 10.35A2 2 0 0 0 16.46 9.28L16.24 8.01A2 2 0 0 0 15.79 7.05L14.95 6.07A2 2 0 0 0 14.05 5.48L12.83 5.08A2 2 0 0 0 11.76 5.03L10.51 5.32A2 2 0 0 0 9.57 5.83L8.64 6.72A2 2 0 0 0 8.1 7.64L7.77 8.88A2 2 0 0 0 9.18 11.33A2 2 0 0 0 11.63 9.92ZM10 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z"
      />
    </svg>
  );
}
