import * as React from 'react';

export type ZapFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ZapFilledIcon({ size = 24, strokeWidth = 2, ...props }: ZapFilledIconProps) {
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
        d="M13.5 3.5 5.3 12.9a.8.8 0 0 0 .6 1.3H11l-.5 6.3 8.2-9.4a.8.8 0 0 0-.6-1.3H13Z"
      />
    </svg>
  );
}
