import * as React from 'react';

export type MailFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function MailFilledIcon({ size = 24, strokeWidth = 2, ...props }: MailFilledIconProps) {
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
        d="M8 5.5h8a4.5 4.5 0 0 1 4.5 4.5v4a4.5 4.5 0 0 1 -4.5 4.5h-8a4.5 4.5 0 0 1 -4.5 -4.5v-4a4.5 4.5 0 0 1 4.5 -4.5ZM6.39 11.66L9.69 13.86A2 2 0 0 0 9.87 13.97L10.44 14.27A2 2 0 0 0 11.05 14.47L11.68 14.57A2 2 0 0 0 12.32 14.57L12.95 14.47A2 2 0 0 0 13.56 14.27L14.13 13.97A2 2 0 0 0 14.31 13.86L17.61 11.66A2 2 0 0 0 18.16 8.89A2 2 0 0 0 15.39 8.34L12.18 10.48L11.99 10.58L12 10.57L12.01 10.58L11.82 10.48L8.61 8.34A2 2 0 0 0 5.84 8.89A2 2 0 0 0 6.39 11.66Z"
      />
    </svg>
  );
}
