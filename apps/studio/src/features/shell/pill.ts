import { buttonVariants } from '@nachui/ui/components/button';
import { cn } from '@nachui/ui/lib/cn';

type Options = Parameters<typeof buttonVariants>[0];

export function pill(options?: Options, className?: string): string {
  return cn(buttonVariants(options), 'rounded-full', className);
}
