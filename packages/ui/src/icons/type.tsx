import * as React from 'react';

export type TypeIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function TypeIcon({ size = 24, strokeWidth = 2, ...props }: TypeIconProps) {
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
      <path d="M6 7.5V6a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 6v1.5" />
      <path d="M12 4.5v15" />
      <path d="M9.5 19.5h5" />
    </svg>
  );
}
