import * as React from 'react';

export type PlayIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function PlayIcon({ size = 24, strokeWidth = 2, ...props }: PlayIconProps) {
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
      <path d="M7 7.5A2 2 0 0 1 10 5.8L17.6 10.3A2 2 0 0 1 17.6 13.7L10 18.2A2 2 0 0 1 7 16.5Z" />
    </svg>
  );
}
