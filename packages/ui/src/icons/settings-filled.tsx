import * as React from 'react';

export type SettingsFilledIconProps = React.SVGProps<SVGSVGElement> & {
  size?: number | string;
};

export function SettingsFilledIcon({
  size = 24,
  strokeWidth = 2,
  ...props
}: SettingsFilledIconProps) {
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
        d="M9.3 6.4A1.5 1.5 0 0 0 10 5.3L10.1 4.8A1.5 1.5 0 0 1 11.6 3.4L12.4 3.4A1.5 1.5 0 0 1 13.9 4.8L14 5.3A1.5 1.5 0 0 0 14.7 6.4L15.5 6.9A1.5 1.5 0 0 0 16.8 6.9L17.3 6.7A1.5 1.5 0 0 1 19.2 7.3L19.7 8.1A1.5 1.5 0 0 1 19.2 10.1L18.8 10.4A1.5 1.5 0 0 0 18.2 11.6L18.2 12.4A1.5 1.5 0 0 0 18.8 13.6L19.2 13.9A1.5 1.5 0 0 1 19.7 15.9L19.2 16.7A1.5 1.5 0 0 1 17.3 17.3L16.8 17.1A1.5 1.5 0 0 0 15.5 17.1L14.7 17.6A1.5 1.5 0 0 0 14 18.7L13.9 19.2A1.5 1.5 0 0 1 12.4 20.6L11.6 20.6A1.5 1.5 0 0 1 10.1 19.2L10 18.7A1.5 1.5 0 0 0 9.3 17.6L8.5 17.1A1.5 1.5 0 0 0 7.2 17.1L6.7 17.3A1.5 1.5 0 0 1 4.8 16.7L4.3 15.9A1.5 1.5 0 0 1 4.8 13.9L5.2 13.6A1.5 1.5 0 0 0 5.8 12.4L5.8 11.6A1.5 1.5 0 0 0 5.2 10.4L4.8 10.1A1.5 1.5 0 0 1 4.3 8.1L4.8 7.3A1.5 1.5 0 0 1 6.7 6.7L7.2 6.9A1.5 1.5 0 0 0 8.5 6.9ZM8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z"
      />
    </svg>
  );
}
