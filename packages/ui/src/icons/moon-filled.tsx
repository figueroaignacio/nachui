import * as React from 'react';

export type MoonFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function MoonFilledIcon({ size = 24, strokeWidth = 2, ...props }: MoonFilledIconProps) {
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
      <path fillRule="evenodd" d="M12 4a5.5 5.5 0 0 0 8 8 8 8 0 1 1-8-8Z" />
    </svg>
  );
}
