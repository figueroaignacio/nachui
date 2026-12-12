import * as React from 'react';

export type ShieldFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ShieldFilledIcon({ size = 24, strokeWidth = 2, ...props }: ShieldFilledIconProps) {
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
        d="M5 7.6a1.5 1.5 0 0 1 1-1.4l5.2-2.4a2 2 0 0 1 1.6 0l5.2 2.4a1.5 1.5 0 0 1 1 1.4V12c0 4.3-3.2 7.3-6.4 8.4a2 2 0 0 1-1.2 0C8.2 19.3 5 16.3 5 12ZM7.79 13.61L9.79 15.61A2 2 0 0 0 12.63 15.6L16.43 11.7A2 2 0 0 0 16.4 8.87A2 2 0 0 0 13.57 8.9L11.18 11.35L10.61 10.79A2 2 0 0 0 7.79 10.79A2 2 0 0 0 7.79 13.61Z"
      />
    </svg>
  );
}
