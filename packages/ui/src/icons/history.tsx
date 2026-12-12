import * as React from 'react';

export type HistoryIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function HistoryIcon({ size = 24, strokeWidth = 2, ...props }: HistoryIconProps) {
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
      <path d="M4 12a8 8 0 1 0 2.3-5.7L4.5 8" />
      <path d="M4.5 3.5V8H9" />
      <path d="M12 8v4l3 2" />
    </svg>
  );
}
