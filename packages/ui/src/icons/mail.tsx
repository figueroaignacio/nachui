import * as React from 'react';

export type MailIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function MailIcon({ size = 24, strokeWidth = 2, ...props }: MailIconProps) {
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
      <rect x="3.5" y="5.5" width="17" height="13" rx="4.5" />
      <path d="M7.5 10l3.3 2.2a2 2 0 0 0 2.4 0L16.5 10" />
    </svg>
  );
}
