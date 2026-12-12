import * as React from 'react';

export type TextCursorInputIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function TextCursorInputIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: TextCursorInputIconProps) {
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
      <path d="M7 7H6a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3h1" />
      <path d="M15 7h3a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3h-3" />
      <path d="M11 4v16" />
      <path d="M9 4h4" />
      <path d="M9 20h4" />
    </svg>
  );
}
