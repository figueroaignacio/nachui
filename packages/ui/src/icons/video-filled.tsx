import * as React from 'react';

export type VideoFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function VideoFilledIcon({ size = 24, strokeWidth = 2, ...props }: VideoFilledIconProps) {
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
        d="M6 6h6a3 3 0 0 1 3 3v6a3 3 0 0 1 -3 3h-6a3 3 0 0 1 -3 -3v-6a3 3 0 0 1 3 -3Z"
      />
      <path fillRule="evenodd" d="M15 10.5l4.4-2.7a1 1 0 0 1 1.6.8v6.8a1 1 0 0 1-1.6.8L15 13.5Z" />
    </svg>
  );
}
