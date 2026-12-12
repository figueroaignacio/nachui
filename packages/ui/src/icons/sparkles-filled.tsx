import * as React from 'react';

export type SparklesFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function SparklesFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: SparklesFilledIconProps) {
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
        d="M11 5c.5 3 2 4.5 5 5-3 .5-4.5 2-5 5-.5-3-2-4.5-5-5 3-.5 4.5-2 5-5Z"
      />
      <path
        fillRule="evenodd"
        d="M17.5 15c.2 1.2.8 1.8 2 2-1.2.2-1.8.8-2 2-.2-1.2-.8-1.8-2-2 1.2-.2 1.8-.8 2-2Z"
      />
    </svg>
  );
}
