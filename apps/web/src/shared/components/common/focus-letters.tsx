import { cn } from '@nachui/ui/lib/cn';

interface FocusLettersProps {
  text: string;
  active?: boolean;
  className?: string;
}

export function FocusLetters({ text, active = true, className }: FocusLettersProps) {
  return (
    <span aria-hidden="true" className={className}>
      {[...text].map((letter, index) => (
        <span
          key={index}
          style={active ? { animationDelay: `${index * 22}ms` } : undefined}
          className={cn('inline-block whitespace-pre', active && 'letter-focus')}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}
