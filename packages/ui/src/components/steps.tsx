import * as React from 'react';
import { cn } from '../lib/cn';

export type StepsProps = React.ComponentProps<'div'>;

export function Steps({ className, children, ...props }: StepsProps) {
  return (
    <div
      data-slot="steps"
      className={cn(
        'steps border-border ms-4 mb-12 border-s ps-6.5 [counter-reset:step]',
        '[&>:is(h3,h4)]:before:bg-secondary-foreground [&>:is(h3,h4)]:before:text-background [&>:is(h3,h4)]:relative [&>:is(h3,h4)]:mt-7! [&>:is(h3,h4)]:mb-5 [&>:is(h3,h4)]:[counter-increment:step] [&>:is(h3,h4)]:before:absolute [&>:is(h3,h4)]:before:-ms-9.25 [&>:is(h3,h4)]:before:-mt-0.5 [&>:is(h3,h4)]:before:flex [&>:is(h3,h4)]:before:h-5 [&>:is(h3,h4)]:before:w-5 [&>:is(h3,h4)]:before:items-center [&>:is(h3,h4)]:before:justify-center [&>:is(h3,h4)]:before:rounded-full [&>:is(h3,h4)]:before:text-center [&>:is(h3,h4)]:before:text-[13px] [&>:is(h3,h4)]:before:font-medium [&>:is(h3,h4)]:before:content-[counter(step)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
