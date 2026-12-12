import * as React from 'react';

export type CalendarFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CalendarFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: CalendarFilledIconProps) {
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
        d="M8.5 5h7a4.5 4.5 0 0 1 4.5 4.5v6.5a4.5 4.5 0 0 1 -4.5 4.5h-7a4.5 4.5 0 0 1 -4.5 -4.5v-6.5a4.5 4.5 0 0 1 4.5 -4.5ZM7.5 12L16.5 12A2 2 0 0 0 18.5 10A2 2 0 0 0 16.5 8L7.5 8A2 2 0 0 0 5.5 10A2 2 0 0 0 7.5 12ZM10 15a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z"
      />
      <path fill="none" d="M8.5 3.5v3" />
      <path fill="none" d="M15.5 3.5v3" />
    </svg>
  );
}
