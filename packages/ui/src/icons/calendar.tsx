import * as React from 'react';

export type CalendarIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CalendarIcon({ size = 24, strokeWidth = 2, ...props }: CalendarIconProps) {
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
      <rect x="4" y="5" width="16" height="15.5" rx="4.5" />
      <path d="M8.5 3.5v3" />
      <path d="M15.5 3.5v3" />
      <path d="M4 10h16" />
      <path d="M12 15h.01" />
    </svg>
  );
}
