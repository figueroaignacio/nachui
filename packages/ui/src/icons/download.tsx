import * as React from 'react';

export type DownloadIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function DownloadIcon({ size = 24, strokeWidth = 2, ...props }: DownloadIconProps) {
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
      <path d="M12 4.5v10" />
      <path d="M8 11l4 4 4-4" />
      <path d="M5 19.5h14" />
    </svg>
  );
}
