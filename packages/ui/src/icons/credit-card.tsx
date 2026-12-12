import * as React from 'react';

export type CreditCardIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function CreditCardIcon({ size = 24, strokeWidth = 2, ...props }: CreditCardIconProps) {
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
      <rect x="3" y="5" width="18" height="14" rx="4" />
      <path d="M3 10h18" />
      <path d="M7 15h3" />
    </svg>
  );
}
