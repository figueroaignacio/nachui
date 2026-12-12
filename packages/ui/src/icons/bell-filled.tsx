import * as React from 'react';

export type BellFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function BellFilledIcon({ size = 24, strokeWidth = 2, ...props }: BellFilledIconProps) {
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
        d="M6.5 15.5v-4a5.5 5.5 0 0 1 11 0v4l1 1.3c.5.6.1 1.5-.7 1.5H6.2c-.8 0-1.2-.9-.7-1.5Z"
      />
      <path fill="none" d="M10.5 20.5h3" />
    </svg>
  );
}
