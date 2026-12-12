import * as React from 'react';

export type FolderFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function FolderFilledIcon({ size = 24, strokeWidth = 2, ...props }: FolderFilledIconProps) {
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
        d="M3.5 8.5a3 3 0 0 1 3-3h2.8a2 2 0 0 1 1.5.7l1.1 1.3a2 2 0 0 0 1.5.7h4.1a3 3 0 0 1 3 3v5.3a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3Z"
      />
    </svg>
  );
}
