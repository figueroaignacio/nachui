import * as React from 'react';

export type StarFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function StarFilledIcon({ size = 24, strokeWidth = 2, ...props }: StarFilledIconProps) {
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
        d="M11.1 5.1c.4-.8 1.5-.8 1.8 0l1.6 3.4 3.7.5c.8.1 1.2 1.1.6 1.7l-2.8 2.6.7 3.7c.2.8-.7 1.5-1.4 1.1L12 16.4l-3.3 1.7c-.7.4-1.6-.3-1.4-1.1l.7-3.7-2.8-2.6c-.6-.6-.2-1.6.6-1.7l3.7-.5 1.6-3.4Z"
      />
    </svg>
  );
}
