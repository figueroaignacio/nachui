import * as React from 'react';

export type ItalicIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function ItalicIcon({ size = 24, strokeWidth = 2, ...props }: ItalicIconProps) {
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
      <path d="M12 4.5h6" />
      <path d="M6 19.5h6" />
      <path d="M15 4.5l-6 15" />
    </svg>
  );
}
