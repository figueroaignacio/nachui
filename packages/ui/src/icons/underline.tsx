import * as React from 'react';

export type UnderlineIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function UnderlineIcon({ size = 24, strokeWidth = 2, ...props }: UnderlineIconProps) {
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
      <path d="M6.5 4.5v5a5.5 5.5 0 0 0 11 0v-5" />
      <path d="M5 19.5h14" />
    </svg>
  );
}
