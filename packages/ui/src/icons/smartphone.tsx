import * as React from 'react';

export type SmartphoneIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function SmartphoneIcon({ size = 24, strokeWidth = 2, ...props }: SmartphoneIconProps) {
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
      <rect x="6" y="3" width="12" height="18" rx="3.5" />
      <path d="M11 17.5h2" />
    </svg>
  );
}
