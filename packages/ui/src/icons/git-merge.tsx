import * as React from 'react';

export type GitMergeIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function GitMergeIcon({ size = 24, strokeWidth = 2, ...props }: GitMergeIconProps) {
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
      <circle cx="7" cy="6" r="2.5" />
      <circle cx="7" cy="18" r="2.5" />
      <circle cx="17" cy="12" r="2.5" />
      <path d="M7 8.5v7" />
      <path d="M7 8.5c0 2 1.6 3.5 3.5 3.5h4" />
    </svg>
  );
}
