import * as React from 'react';

export type PackageIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function PackageIcon({ size = 24, strokeWidth = 2, ...props }: PackageIconProps) {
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
      <path d="M11 3.5a2 2 0 0 1 2 0l5.5 3a2 2 0 0 1 1 1.8v7.4a2 2 0 0 1-1 1.8l-5.5 3a2 2 0 0 1-2 0l-5.5-3a2 2 0 0 1-1-1.8V8.3a2 2 0 0 1 1-1.8Z" />
      <path d="M4.8 7.3 12 11.3l7.2-4" />
      <path d="M12 11.3v9.2" />
    </svg>
  );
}
