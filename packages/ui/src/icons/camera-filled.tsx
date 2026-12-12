import * as React from 'react';

export type CameraFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CameraFilledIcon({ size = 24, strokeWidth = 2, ...props }: CameraFilledIconProps) {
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
        d="M3.5 11a4 4 0 0 1 4-4h.5l1.2-1.8a2 2 0 0 1 1.7-.9h2.2a2 2 0 0 1 1.7.9L16 7h.5a4 4 0 0 1 4 4v5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4ZM8 13.5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z"
      />
    </svg>
  );
}
