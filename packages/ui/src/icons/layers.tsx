import * as React from 'react';

export type LayersIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function LayersIcon({ size = 24, strokeWidth = 2, ...props }: LayersIconProps) {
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
      <path d="M12.6 4.2L19.4 7A0.5 0.5 0 0 1 19.4 8L12.6 10.8A1.5 1.5 0 0 1 11.4 10.8L4.6 8A0.5 0.5 0 0 1 4.6 7L11.4 4.2A1.5 1.5 0 0 1 12.6 4.2Z" />
      <path d="M3.5 12L11.4 15.3A1.5 1.5 0 0 0 12.6 15.3L20.5 12" />
      <path d="M3.5 16.5L11.4 19.8A1.5 1.5 0 0 0 12.6 19.8L20.5 16.5" />
    </svg>
  );
}
