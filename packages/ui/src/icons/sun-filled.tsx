import * as React from 'react';

export type SunFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function SunFilledIcon({ size = 24, strokeWidth = 2, ...props }: SunFilledIconProps) {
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
      <path fillRule="evenodd" d="M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" />
      <path fill="none" d="M12 3v1.5" />
      <path fill="none" d="M12 19.5V21" />
      <path fill="none" d="M3 12h1.5" />
      <path fill="none" d="M19.5 12H21" />
      <path fill="none" d="M5.6 5.6l1.1 1.1" />
      <path fill="none" d="M17.3 17.3l1.1 1.1" />
      <path fill="none" d="M5.6 18.4l1.1-1.1" />
      <path fill="none" d="M17.3 6.7l1.1-1.1" />
    </svg>
  );
}
