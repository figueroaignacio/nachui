'use client';

import { useCallback, useEffect, useId } from 'react';

import { Dialog } from '@nachui/ui/components/dialog';
import { useTranslations } from 'next-intl';

import { useKbdShortcut } from '@/hooks/use-kbd-shortcut';
import { useRouter } from '@/i18n/navigation';

import { useSearch } from '../hooks/use-search';
import { SearchInput } from './search-input';
import { SearchResults } from './search-results';

type SearcherProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAsk: (question: string) => void;
};

export function Searcher({ open, onOpenChange, onAsk }: SearcherProps) {
  const t = useTranslations('components.searcher');
  const router = useRouter();
  const { query, setQuery, results, askIndex, selectedIndex, setSelectedIndex, moveSelection } =
    useSearch();

  const listboxId = useId();
  const optionId = useCallback((index: number) => `${listboxId}-option-${index}`, [listboxId]);
  const hasResults = results.length > 0;
  const term = query.trim();

  useKbdShortcut(['mod', 'k'], () => onOpenChange(!open), { allowInEditable: true });

  useEffect(() => {
    if (!open) setQuery('');
  }, [open, setQuery]);

  const ask = () => {
    onOpenChange(false);
    onAsk(term);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveSelection(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const active = results[selectedIndex];
      if (!active) return ask();
      router.push(active.href);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        showClose={false}
        aria-label={t('label')}
        className="top-3 flex max-w-[32.5rem] translate-y-0 flex-col gap-0 overflow-hidden rounded-xl p-2 max-md:w-[calc(100%-1.5rem)] md:top-[18dvh]"
      >
        <div className="flex shrink-0 items-center">
          <SearchInput
            value={query}
            onValueChange={setQuery}
            onKeyDown={handleKeyDown}
            label={t('label')}
            listboxId={listboxId}
            activeOptionId={optionId(selectedIndex)}
          />
          <Dialog.Close className="text-muted-foreground focus-visible:ring-ring h-11 shrink-0 rounded-md px-3 text-[15px] focus-visible:ring-2 focus-visible:outline-none md:hidden">
            {t('close')}
          </Dialog.Close>
        </div>
        <div role="status">
          {term && !hasResults && (
            <p className="text-muted-foreground px-3.5 pt-1 pb-3 text-[15px] [overflow-wrap:anywhere]">
              {t('noResults', { query: term })}. {t('tryAnother')}
            </p>
          )}
        </div>
        <SearchResults
          results={results}
          selectedIndex={selectedIndex}
          onHighlight={setSelectedIndex}
          onNavigate={() => onOpenChange(false)}
          askIndex={askIndex}
          askLabel={term ? t('askAbout', { query: term }) : t('ask')}
          onAsk={ask}
          listboxId={listboxId}
          optionId={optionId}
          label={t('results')}
        />
      </Dialog.Content>
    </Dialog>
  );
}
