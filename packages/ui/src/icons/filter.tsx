import * as React from 'react';

export type FilterIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function FilterIcon({ size = 24, strokeWidth = 2, ...props }: FilterIconProps) {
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
      <path d="M4.5 6.2c0-.9.7-1.7 1.7-1.7h11.6c1 0 1.7.8 1.7 1.7 0 .4-.1.8-.4 1.1L14 13v5.3a1 1 0 0 1-.6.9l-2.2 1.1a1 1 0 0 1-1.2-.9V13L4.9 7.3c-.3-.3-.4-.7-.4-1.1Z" />
    </svg>
  );
}
