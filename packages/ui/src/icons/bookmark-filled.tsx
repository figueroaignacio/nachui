import * as React from 'react';

export type BookmarkFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function BookmarkFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: BookmarkFilledIconProps) {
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
        d="M6 6.5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v12.6c0 .8-.9 1.3-1.6.8L12 16.8l-4.4 3.1c-.7.5-1.6 0-1.6-.8Z"
      />
    </svg>
  );
}
