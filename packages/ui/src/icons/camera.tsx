import * as React from 'react';

export type CameraIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CameraIcon({ size = 24, strokeWidth = 2, ...props }: CameraIconProps) {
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
      <path d="M3.5 11a4 4 0 0 1 4-4h.5l1.2-1.8a2 2 0 0 1 1.7-.9h2.2a2 2 0 0 1 1.7.9L16 7h.5a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4Z" />
      <circle cx="12" cy="13.5" r="3" />
    </svg>
  );
}
