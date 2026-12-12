import * as React from 'react';

export type MonitorIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function MonitorIcon({ size = 24, strokeWidth = 2, ...props }: MonitorIconProps) {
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
      <rect x="3" y="3.5" width="18" height="12" rx="3.5" />
      <path d="M12 15.5V20" />
      <path d="M8.5 20h7" />
    </svg>
  );
}
