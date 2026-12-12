import * as React from 'react';

export type LayoutGridFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function LayoutGridFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: LayoutGridFilledIconProps) {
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
        d="M6 4h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-2a2 2 0 0 1 2 -2Z"
      />
      <path
        fillRule="evenodd"
        d="M16 4h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-2a2 2 0 0 1 2 -2Z"
      />
      <path
        fillRule="evenodd"
        d="M6 14h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-2a2 2 0 0 1 2 -2Z"
      />
      <path
        fillRule="evenodd"
        d="M16 14h2a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-2a2 2 0 0 1 2 -2Z"
      />
    </svg>
  );
}
