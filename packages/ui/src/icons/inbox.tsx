import * as React from 'react';

export type InboxIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function InboxIcon({ size = 24, strokeWidth = 2, ...props }: InboxIconProps) {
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
      <path d="M3 12.5v4a3.5 3.5 0 0 0 3.5 3.5h11a3.5 3.5 0 0 0 3.5-3.5v-4l-2.3-5.6A3 3 0 0 0 16 5H8a3 3 0 0 0-2.7 1.9Z" />
      <path d="M3 12.5h4l1.5 2.5h7l1.5-2.5h4" />
    </svg>
  );
}
