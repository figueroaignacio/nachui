import * as React from 'react';

export type PaperclipIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function PaperclipIcon({ size = 24, strokeWidth = 2, ...props }: PaperclipIconProps) {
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
      <path d="M13.8 8L9.6 12.2A1.8 1.8 0 0 0 12.1 14.7L17.1 9.8A3.6 3.6 0 0 0 12 4.7L6 10.7A5.4 5.4 0 0 0 13.6 18.3L18.9 13" />
    </svg>
  );
}
