import * as React from 'react';

export type FolderOpenIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function FolderOpenIcon({ size = 24, strokeWidth = 2, ...props }: FolderOpenIconProps) {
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
      <path d="M18.5 12v-1.3a2.5 2.5 0 0 0-2.5-2.5h-2.6a2 2 0 0 1-1.5-.7l-1.1-1.3a2 2 0 0 0-1.5-.7H6.5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h10.4a2 2 0 0 0 1.9-1.3l1.9-4.6a1.1 1.1 0 0 0-1-1.6H9.8a2 2 0 0 0-1.8 1.2L6.8 16" />
    </svg>
  );
}
