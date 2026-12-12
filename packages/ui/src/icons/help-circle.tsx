import * as React from 'react';

export type HelpCircleIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function HelpCircleIcon({ size = 24, strokeWidth = 2, ...props }: HelpCircleIconProps) {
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
      <circle cx="12" cy="12" r="8" />
      <path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.4" />
      <path d="M12 16.5h.01" />
    </svg>
  );
}
