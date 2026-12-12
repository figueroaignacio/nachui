import * as React from 'react';

export type HeartFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function HeartFilledIcon({ size = 24, strokeWidth = 2, ...props }: HeartFilledIconProps) {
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
        d="M12 19.5C8 17.2 4.5 14.2 4.5 10.3 4.5 8 6.3 6.2 8.5 6.2c1.4 0 2.6.7 3.5 1.8.9-1.1 2.1-1.8 3.5-1.8 2.2 0 4 1.8 4 4.1 0 3.9-3.5 6.9-7.5 9.2Z"
      />
    </svg>
  );
}
