'use client';

import { useTranslations } from 'next-intl';

import type { BrickSourceFile } from '@/features/bricks/lib/get-brick-source';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useTabState } from '@/hooks/use-tab-state';
import { Button } from '@nachui/ui/components/button';
import { Callout } from '@nachui/ui/components/callout';
import { Tabs } from '@nachui/ui/components/tabs';
import { ToggleGroup } from '@nachui/ui/components/toggle-group';
import { Tooltip } from '@nachui/ui/components/tooltip';
import { CheckIcon } from '@nachui/ui/icons/check';
import { CopyIcon } from '@nachui/ui/icons/copy';
import { MonitorIcon } from '@nachui/ui/icons/monitor';
import { SmartphoneIcon } from '@nachui/ui/icons/smartphone';
import { cn } from '@nachui/ui/lib/cn';
import { BrickCodeViewer } from './brick-code-viewer';

interface BrickPreviewProps {
  id: string;
  name: string;
  description: string;
  children: React.ReactNode;
  files: BrickSourceFile[] | null;
  installCommand?: string;
}

type ViewportSize = 'desktop' | 'mobile';
type BrickTab = 'preview' | 'code';

const VIEWPORTS: ViewportSize[] = ['desktop', 'mobile'];
const BRICK_TABS: BrickTab[] = ['preview', 'code'];

const isViewport = (value: string): value is ViewportSize =>
  (VIEWPORTS as string[]).includes(value);

const VIEWPORT_WIDTHS: Record<ViewportSize, string> = {
  desktop: 'w-full',
  mobile: 'max-w-[375px]',
};

export function BrickPreview({
  id,
  name,
  description,
  children,
  files,
  installCommand,
}: BrickPreviewProps) {
  const [tab, setTab] = useTabState({
    values: BRICK_TABS,
    defaultValue: 'preview',
    param: `${id}-tab`,
  });
  const [viewport, setViewport] = useTabState({
    values: VIEWPORTS,
    defaultValue: 'desktop',
    param: `${id}-view`,
  });
  const { isCopied, copyToClipboard } = useCopyToClipboard(2000);
  const t = useTranslations('sections.bricks.preview');

  return (
    <section aria-labelledby={`brick-${id}-title`} className="border-border border-t pt-10">
      <Tabs value={tab} onValueChange={setTab} variant="underline" className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id={`brick-${id}-title`}
              className="font-heading text-foreground text-[17px] leading-snug font-medium"
            >
              {name}
            </h2>
            <p className="text-muted-foreground mt-1 font-mono text-[13px]">{description}</p>
          </div>

          <div className="flex items-center gap-3">
            <Tabs.List variant="underline" className="border-0">
              <Tabs.Trigger variant="underline" value="preview">
                {t('preview')}
              </Tabs.Trigger>
              <Tabs.Trigger variant="underline" value="code">
                {t('code')}
              </Tabs.Trigger>
            </Tabs.List>

            <ToggleGroup
              type="single"
              size="sm"
              required
              value={viewport}
              onValueChange={(value) => {
                if (isViewport(value)) setViewport(value);
              }}
              aria-label={t('viewport')}
              className="hidden sm:flex"
            >
              <ToggleGroup.Item value="desktop" aria-label={t('desktop')}>
                <MonitorIcon size={14} aria-hidden="true" />
              </ToggleGroup.Item>
              <ToggleGroup.Item value="mobile" aria-label={t('mobile')}>
                <SmartphoneIcon size={14} aria-hidden="true" />
              </ToggleGroup.Item>
            </ToggleGroup>

            {installCommand && (
              <Tooltip>
                <Tooltip.Trigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(installCommand)}
                    aria-label={isCopied ? t('copied') : t('copy')}
                    className={cn('font-mono font-normal', isCopied && 'text-success-text')}
                  >
                    {isCopied ? (
                      <CheckIcon size={12} aria-hidden="true" />
                    ) : (
                      <CopyIcon size={12} aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">{installCommand}</span>
                  </Button>
                </Tooltip.Trigger>
                <Tooltip.Content>{isCopied ? t('copied') : t('copy')}</Tooltip.Content>
              </Tooltip>
            )}
          </div>
        </div>

        <Tabs.Content value="preview" className="mt-0">
          <div className="bg-surface-muted shadow-xs">
            <div
              className={cn(
                'mx-auto flex min-h-[500px] items-center justify-center p-6 transition-all duration-300 sm:p-10',
                VIEWPORT_WIDTHS[viewport],
              )}
            >
              {children}
            </div>
          </div>
        </Tabs.Content>

        <Tabs.Content value="code" className="mt-0">
          {files && files.length > 0 ? (
            <BrickCodeViewer files={files} />
          ) : (
            <Callout variant="destructive">
              <Callout.Title className="font-mono">{t('missingSource', { name })}</Callout.Title>
            </Callout>
          )}
        </Tabs.Content>
      </Tabs>
    </section>
  );
}
