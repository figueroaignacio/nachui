import * as React from 'react';

export type PuzzleIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function PuzzleIcon({ size = 24, strokeWidth = 2, ...props }: PuzzleIconProps) {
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
      <path d="M4 10a3 3 0 0 1 3-3h1.8a2 2 0 1 1 3.4 0H14a3 3 0 0 1 3 3v1.8a2 2 0 1 1 0 3.4V17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" />
    </svg>
  );
}
