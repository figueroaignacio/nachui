import * as React from 'react';

export type CloudUploadIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CloudUploadIcon({ size = 24, strokeWidth = 2, ...props }: CloudUploadIconProps) {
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
      <path d="M7.5 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.5 3.3 3.3 0 0 1-1.1 6.5" />
      <path d="M12 20.5V12" />
      <path d="M9.5 14.5 12 12l2.5 2.5" />
    </svg>
  );
}
