import * as React from 'react';

export type NavigationIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function NavigationIcon({ size = 24, strokeWidth = 2, ...props }: NavigationIconProps) {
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
      <path d="M4.9 10.4L17.9 5.4A0.5 0.5 0 0 1 18.6 6.1L13.6 19.1A0.5 0.5 0 0 1 12.6 19L11 13L5 11.4A0.5 0.5 0 0 1 4.9 10.4Z" />
    </svg>
  );
}
