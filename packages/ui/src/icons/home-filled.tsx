import * as React from 'react';

export type HomeFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function HomeFilledIcon({ size = 24, strokeWidth = 2, ...props }: HomeFilledIconProps) {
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
        d="M4.5 11a2.5 2.5 0 0 1 .9-1.9l5-4.3a2.5 2.5 0 0 1 3.2 0l5 4.3a2.5 2.5 0 0 1 .9 1.9v6.5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3ZM10 18.5L14 18.5A2 2 0 0 0 16 16.5A2 2 0 0 0 14 14.5L10 14.5A2 2 0 0 0 8 16.5A2 2 0 0 0 10 18.5Z"
      />
    </svg>
  );
}
