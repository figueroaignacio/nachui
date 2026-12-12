import * as React from 'react';

export type ExternalLinkIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ExternalLinkIcon({ size = 24, strokeWidth = 2, ...props }: ExternalLinkIconProps) {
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
      <path d="M13 4h7v7" />
      <path d="M20 4l-8 8" />
      <path d="M18 14.5v1.5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4h1.5" />
    </svg>
  );
}
