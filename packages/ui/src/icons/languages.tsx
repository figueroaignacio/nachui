import * as React from 'react';

export type LanguagesIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function LanguagesIcon({ size = 24, strokeWidth = 2, ...props }: LanguagesIconProps) {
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
      <path d="M4 5.5h9" />
      <path d="M8.5 3.5v2" />
      <path d="M11 5.5c-.8 3.3-3 6-6 8" />
      <path d="M6.5 8.5c1 2.2 2.8 4 5 5" />
      <path d="M13 20l4-8.5 4 8.5" />
      <path d="M14.5 17h5" />
    </svg>
  );
}
