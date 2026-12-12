import * as React from 'react';

export type PaletteIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function PaletteIcon({ size = 24, strokeWidth = 2, ...props }: PaletteIconProps) {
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
      <path d="M12 3.5a8.5 8.5 0 0 0 0 17c1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.7 1.7-1.7h2.1a4 4 0 0 0 4-4c0-4.2-3.8-7.2-8.5-7.2Z" />
      <path d="M8 11.5h.01" />
      <path d="M10.5 8h.01" />
      <path d="M15 8.5h.01" />
    </svg>
  );
}
