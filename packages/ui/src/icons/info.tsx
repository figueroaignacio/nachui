import * as React from 'react';

export type InfoIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function InfoIcon({ size = 24, strokeWidth = 2, ...props }: InfoIconProps) {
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
      <path d="M12 11.5V16" />
      <path d="M12 8h.01" />
    </svg>
  );
}
