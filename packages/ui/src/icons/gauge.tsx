import * as React from 'react';

export type GaugeIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function GaugeIcon({ size = 24, strokeWidth = 2, ...props }: GaugeIconProps) {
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
      <path d="M5.1 17a8 8 0 1 1 13.8 0" />
      <path d="M12 14l3-3.5" />
    </svg>
  );
}
