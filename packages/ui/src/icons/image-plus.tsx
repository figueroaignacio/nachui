import * as React from 'react';

export type ImagePlusIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ImagePlusIcon({ size = 24, strokeWidth = 2, ...props }: ImagePlusIconProps) {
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
      <path d="M11.5 4.5H8a4.5 4.5 0 0 0-4.5 4.5v6A4.5 4.5 0 0 0 8 19.5h8a4.5 4.5 0 0 0 4.5-4.5v-3" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M4 16.5l3.6-3a2 2 0 0 1 2.6 0l5.3 4.8" />
      <path d="M18 3v6" />
      <path d="M15 6h6" />
    </svg>
  );
}
