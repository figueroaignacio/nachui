import * as React from 'react';

export type GamepadIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function GamepadIcon({ size = 24, strokeWidth = 2, ...props }: GamepadIconProps) {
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
      <rect x="3" y="6" width="18" height="12" rx="5" />
      <path d="M8 10v4" />
      <path d="M6 12h4" />
      <path d="M15 13h.01" />
      <path d="M17.5 10.5h.01" />
    </svg>
  );
}
