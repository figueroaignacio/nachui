import * as React from 'react';

export type CursorIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CursorIcon({ size = 24, strokeWidth = 2, ...props }: CursorIconProps) {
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
      <path d="M6.1 5.4L18.8 10.5A0.5 0.5 0 0 1 18.8 11.5L13.5 13.5L11.5 18.8A0.5 0.5 0 0 1 10.5 18.8L5.4 6.1A0.5 0.5 0 0 1 6.1 5.4Z" />
    </svg>
  );
}
