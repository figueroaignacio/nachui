'use client';

import { Slider } from '@repo/ui/components/slider';
import { Switch } from '@repo/ui/components/switch';
import { ToggleGroup } from '@repo/ui/components/toggle-group';
import { cn } from '@repo/ui/lib/cn';
import { useTranslations } from 'next-intl';
import * as React from 'react';
import { soloCode, type SoloDefinition, type SoloValue } from './solos/define';
import { linesToText, soloJsx, type Line, type TokenKind } from './solos/jsx';

const TOKEN_CLASS: Record<TokenKind, string> = {
  tag: 'text-(--code-tag)',
  attr: 'text-(--code-function)',
  string: 'text-(--code-string)',
  punct: 'text-(--code-punctuation)',
  text: 'text-(--code-plain)',
  muted: 'text-(--code-comment)',
  plain: '',
};

function noop() {}

function codeLines(solo: SoloDefinition, values: Record<string, SoloValue>): Line[] {
  const lines = solo.scope
    ? soloJsx(solo.render(values, noop), solo.scope, solo.controls, values)
    : null;
  return lines ?? [{ indent: 0, tokens: [{ kind: 'text', text: soloCode(solo, values) }] }];
}

function fitsInline(options: readonly string[]) {
  return options.length <= 3 && options.join('').length <= 20;
}

interface ViewSwitchProps {
  /** Whether the stage shows the solo instead of the demo. */
  active: boolean;
  onActiveChange: (active: boolean) => void;
  className?: string;
}

/** Demo or Solo: the page's demo as it is, or the component on its own with its props. */
export function ViewSwitch({ active, onActiveChange, className }: ViewSwitchProps) {
  const t = useTranslations('docs.stage.inspector');
  return (
    <ToggleGroup
      type="single"
      required
      size="sm"
      aria-label={t('view')}
      value={active ? 'solo' : 'demo'}
      onValueChange={(value) => onActiveChange(value === 'solo')}
      className={cn('bg-popover shadow-md', className)}
    >
      <ToggleGroup.Item value="demo" className="px-3 text-[13px]">
        {t('demo')}
      </ToggleGroup.Item>
      <ToggleGroup.Item value="solo" className="px-3 text-[13px]">
        {t('solo')}
      </ToggleGroup.Item>
    </ToggleGroup>
  );
}

interface SoloPropsProps {
  solo: SoloDefinition;
  values: Record<string, SoloValue>;
  onValuesChange: (values: Record<string, SoloValue>) => void;
}

/**
 * The Props tab: a control for each prop the solo takes, and the JSX those
 * choices add up to, written out in full so it can be copied as it is.
 */
export function SoloProps({ solo, values, onValuesChange }: SoloPropsProps) {
  const t = useTranslations('docs.stage.inspector');
  const [copied, setCopied] = React.useState(false);
  const id = React.useId();

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const lines = codeLines(solo, values);
  const set = (key: string, value: SoloValue) => onValuesChange({ ...values, [key]: value });
  const controls = Object.entries(solo.controls);

  return (
    <div className="flex flex-col gap-4">
      {controls.length === 0 ? (
        <p className="text-muted-foreground">{t('noProps')}</p>
      ) : (
        <div className="divide-rule flex flex-col divide-y">
          {controls.map(([key, control]) => {
            const value = values[key] ?? control.default;
            const labelId = `${id}-${key}`;
            const label = (
              <span id={labelId} className="font-mono text-xs">
                {key}
              </span>
            );
            if (control.type === 'flag') {
              return (
                <div key={key} className="flex min-h-11 items-center justify-between gap-3">
                  <label htmlFor={labelId} className="font-mono text-xs">
                    {key}
                  </label>
                  <Switch
                    id={labelId}
                    checked={Boolean(value)}
                    onCheckedChange={(checked) => set(key, checked)}
                  />
                </div>
              );
            }
            if (control.type === 'range') {
              return (
                <div key={key} className="flex flex-col gap-2.5 py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    {label}
                    <span className="text-muted-foreground font-mono text-xs tabular-nums">
                      {String(value)}
                    </span>
                  </div>
                  <Slider
                    value={[Number(value)]}
                    onValueChange={([next]) => set(key, next ?? control.default)}
                    min={control.min}
                    max={control.max}
                    step={control.step}
                  >
                    <Slider.Track>
                      <Slider.Range />
                    </Slider.Track>
                    <Slider.Thumb aria-labelledby={labelId} />
                  </Slider>
                </div>
              );
            }
            const inline = fitsInline(control.options);
            return (
              <div
                key={key}
                className={cn(
                  'flex gap-3',
                  inline ? 'min-h-11 items-center justify-between' : 'flex-col gap-2 py-3',
                )}
              >
                {label}
                <ToggleGroup
                  type="single"
                  required
                  size="sm"
                  aria-labelledby={labelId}
                  value={String(value)}
                  onValueChange={(next) => next && set(key, next)}
                  className={cn(!inline && 'w-fit max-w-full flex-wrap')}
                >
                  {control.options.map((option) => (
                    <ToggleGroup.Item
                      key={option}
                      value={option}
                      className="px-2.5 font-mono text-xs"
                    >
                      {option}
                    </ToggleGroup.Item>
                  ))}
                </ToggleGroup>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-code rounded-sm inset-shadow-sm">
        <div className="flex items-center justify-between gap-2 ps-3 pe-1.5 pt-1.5">
          <span className="text-muted-foreground text-xs">{t('code')}</span>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(linesToText(lines)).then(() => setCopied(true));
            }}
            className="bg-secondary text-secondary-foreground hover:bg-accent focus-visible:ring-ring h-7 rounded-full px-2.5 text-xs font-medium shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            {copied ? t('copied') : t('copy')}
          </button>
        </div>
        <pre className="max-h-96 overflow-y-auto px-3 pt-1.5 pb-3 font-mono text-xs leading-5">
          <code>
            {lines.map((line, index) => (
              <span
                key={index}
                className="block -indent-[2ch] break-words whitespace-pre-wrap"
                style={{ paddingInlineStart: `${line.indent * 2 + 2}ch` }}
              >
                {line.tokens.map((token, tokenIndex) => (
                  <span key={tokenIndex} className={TOKEN_CLASS[token.kind]}>
                    {token.text}
                  </span>
                ))}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
