import * as React from 'react';

export type SunIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function SunIcon({ size = 24, strokeWidth = 2, ...props }: SunIconProps) {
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
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v1.5" />
      <path d="M12 19.5V21" />
      <path d="M3 12h1.5" />
      <path d="M19.5 12H21" />
      <path d="M5.6 5.6l1.1 1.1" />
      <path d="M17.3 17.3l1.1 1.1" />
      <path d="M5.6 18.4l1.1-1.1" />
      <path d="M17.3 6.7l1.1-1.1" />
    </svg>
  );
}
