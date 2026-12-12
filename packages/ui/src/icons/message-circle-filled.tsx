import * as React from 'react';

export type MessageCircleFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function MessageCircleFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: MessageCircleFilledIconProps) {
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
        d="M20 11.5c0 4.1-3.6 7.5-8 7.5-1.2 0-2.3-.2-3.3-.6l-4.2 1.1 1.2-3.4C4.6 14.8 4 13.2 4 11.5 4 7.4 7.6 4 12 4s8 3.4 8 7.5Z"
      />
    </svg>
  );
}
