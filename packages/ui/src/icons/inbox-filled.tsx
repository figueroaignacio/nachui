import * as React from 'react';

export type InboxFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function InboxFilledIcon({ size = 24, strokeWidth = 2, ...props }: InboxFilledIconProps) {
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
      <path
        fillRule="evenodd"
        d="M3 12.5v4a3.5 3.5 0 0 0 3.5 3.5h11a3.5 3.5 0 0 0 3.5-3.5v-4l-2.3-5.6A3 3 0 0 0 16 5H8a3 3 0 0 0-2.7 1.9ZM5.5 14.5L5.87 14.5L6.79 16.03A2 2 0 0 0 8.5 17L15.5 17A2 2 0 0 0 17.21 16.03L18.13 14.5L18.5 14.5A2 2 0 0 0 20.5 12.5A2 2 0 0 0 18.5 10.5L17 10.5A2 2 0 0 0 15.29 11.47L14.37 13L9.63 13L8.71 11.47A2 2 0 0 0 7 10.5L5.5 10.5A2 2 0 0 0 3.5 12.5A2 2 0 0 0 5.5 14.5Z"
      />
    </svg>
  );
}
