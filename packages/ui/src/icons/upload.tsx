import * as React from 'react';

export type UploadIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function UploadIcon({ size = 24, strokeWidth = 2, ...props }: UploadIconProps) {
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
      <path d="M12 15V5" />
      <path d="M8 8.5l4-4 4 4" />
      <path d="M5 19.5h14" />
    </svg>
  );
}
