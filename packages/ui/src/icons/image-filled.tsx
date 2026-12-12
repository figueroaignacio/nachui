import * as React from 'react';

export type ImageFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ImageFilledIcon({ size = 24, strokeWidth = 2, ...props }: ImageFilledIconProps) {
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
        d="M8 4.5h8a4.5 4.5 0 0 1 4.5 4.5v6a4.5 4.5 0 0 1 -4.5 4.5h-8a4.5 4.5 0 0 1 -4.5 -4.5v-6a4.5 4.5 0 0 1 4.5 -4.5ZM6 9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0ZM7.26 17.35L8.74 16.15L8.91 16.05L8.9 16.05L8.89 16.05L9.01 16.12L12.15 18.98A2 2 0 0 0 14.98 18.85A2 2 0 0 0 14.85 16.02L11.55 13.02A2 2 0 0 0 11.21 12.78L10.61 12.42A2 2 0 0 0 9.94 12.17L9.25 12.05A2 2 0 0 0 8.55 12.05L7.86 12.17A2 2 0 0 0 7.19 12.42L6.59 12.78A2 2 0 0 0 6.34 12.95L4.74 14.25A2 2 0 0 0 4.45 17.06A2 2 0 0 0 7.26 17.35Z"
      />
    </svg>
  );
}
