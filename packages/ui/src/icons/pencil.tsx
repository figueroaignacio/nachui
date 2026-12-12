import * as React from 'react';

export type PencilIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function PencilIcon({ size = 24, strokeWidth = 2, ...props }: PencilIconProps) {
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
      <path d="M16.4 4.4a2.3 2.3 0 0 1 3.2 3.2L8.4 18.8a2 2 0 0 1-.9.5l-3 .9c-.4.1-.8-.3-.7-.7l.9-3a2 2 0 0 1 .5-.9Z" />
      <path d="M14 6.8l3.2 3.2" />
    </svg>
  );
}
