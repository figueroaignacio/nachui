import * as React from 'react';

export type FileIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function FileIcon({ size = 24, strokeWidth = 2, ...props }: FileIconProps) {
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
      <path d="M13 3H9a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4V9Z" />
      <path d="M13 3v3.5a2.5 2.5 0 0 0 2.5 2.5H19" />
    </svg>
  );
}
