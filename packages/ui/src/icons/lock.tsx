import * as React from 'react';

export type LockIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function LockIcon({ size = 24, strokeWidth = 2, ...props }: LockIconProps) {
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
      <rect x="5" y="10.5" width="14" height="10" rx="4" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      <path d="M12 15.5h.01" />
    </svg>
  );
}
