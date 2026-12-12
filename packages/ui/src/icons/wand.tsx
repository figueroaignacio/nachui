import * as React from 'react';

export type WandIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function WandIcon({ size = 24, strokeWidth = 2, ...props }: WandIconProps) {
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
      <path d="M4 20l9-9" />
      <path d="M10.5 8.5l5 5" />
      <path d="M14.5 5V3" />
      <path d="M17.7 6.3l1.4-1.4" />
      <path d="M19 9.5h2" />
    </svg>
  );
}
