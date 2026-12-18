import { Button } from '@nachui/ui/components/button';
import { Input } from '@nachui/ui/components/input';
import { SearchIcon } from '@nachui/ui/icons/search';
import { XIcon } from '@nachui/ui/icons/x';
import { cn } from '@nachui/ui/lib/cn';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  placeholder?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  label: string;
  clearLabel: string;
  listboxId: string;
  activeOptionId?: string;
  expanded: boolean;
  count?: number;
}

export function SearchInput({
  value,
  onChange,
  onClear,
  onKeyDown,
  placeholder,
  inputRef,
  label,
  clearLabel,
  listboxId,
  activeOptionId,
  expanded,
  count,
}: SearchInputProps) {
  return (
    <div className="relative shrink-0">
      <Input
        ref={inputRef}
        type="text"
        role="combobox"
        data-autofocus
        size="lg"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        leftIcon={<SearchIcon className="size-4.5" aria-hidden="true" />}
        className={cn('h-13 rounded-lg ps-10 text-[17px]', value ? 'pe-24' : 'pe-4')}
        aria-label={label}
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={expanded}
        aria-activedescendant={activeOptionId}
      />
      <div className="absolute inset-y-0 end-2 flex items-center gap-1">
        {count !== undefined && (
          <span className="text-muted-foreground font-mono text-xs tabular-nums">{count}</span>
        )}
        {value && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClear}
            aria-label={clearLabel}
            className="text-muted-foreground hover:text-foreground size-8"
          >
            <XIcon size={14} aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
