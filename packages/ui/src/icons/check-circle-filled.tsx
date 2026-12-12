import * as React from 'react';

export type CheckCircleFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CheckCircleFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: CheckCircleFilledIconProps) {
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
        d="M4 12a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM7.39 13.71L9.49 15.81A2 2 0 0 0 12.33 15.8L16.63 11.4A2 2 0 0 0 16.6 8.57A2 2 0 0 0 13.77 8.6L10.88 11.56L10.21 10.89A2 2 0 0 0 7.39 10.89A2 2 0 0 0 7.39 13.71Z"
      />
    </svg>
  );
}
