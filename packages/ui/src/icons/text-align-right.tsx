import * as React from 'react';

export type TextAlignRightIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function TextAlignRightIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: TextAlignRightIconProps) {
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
      <path d="M5 7h14" />
      <path d="M10 12h9" />
      <path d="M7 17h12" />
    </svg>
  );
}
