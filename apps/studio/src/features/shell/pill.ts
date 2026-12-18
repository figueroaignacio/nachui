import { buttonVariants } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/cn';

type Options = Parameters<typeof buttonVariants>[0];

export function pill(options?: Options, className?: string): string {
  return cn(buttonVariants(options), 'rounded-full', className);
}
