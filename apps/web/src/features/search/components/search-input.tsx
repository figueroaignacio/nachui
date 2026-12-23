import { cn } from '@nachui/ui/lib/cn';

interface SearchInputProps extends Omit<React.ComponentProps<'input'>, 'onChange' | 'value'> {
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  listboxId: string;
  activeOptionId?: string;
  expanded: boolean;
}

export function SearchInput({
  value,
  onValueChange,
  label,
  listboxId,
  activeOptionId,
  expanded,
  className,
  ...props
}: SearchInputProps) {
  return (
    <input
      type="text"
      role="combobox"
      data-autofocus
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      enterKeyHint="go"
      placeholder={label}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      aria-label={label}
      aria-autocomplete="list"
      aria-controls={expanded ? listboxId : undefined}
      aria-expanded={expanded}
      aria-activedescendant={activeOptionId}
      className={cn(
        'text-foreground placeholder:text-muted-foreground h-12 w-full min-w-0 flex-1 bg-transparent px-3.5 text-lg outline-none',
        className,
      )}
      {...props}
    />
  );
}
