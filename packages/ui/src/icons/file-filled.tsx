import * as React from 'react';

export type FileFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function FileFilledIcon({ size = 24, strokeWidth = 2, ...props }: FileFilledIconProps) {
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
        d="M11 3H9a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4v-6h-3.5A4.5 4.5 0 0 1 11 6.5Z"
      />
      <path fillRule="evenodd" d="M15 5v1.5a.5.5 0 0 0 .5.5H17Z" />
    </svg>
  );
}
