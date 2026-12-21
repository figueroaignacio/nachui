'use client';

import { Shimmer } from '@nachui/ui/ai/shimmer';
import { StackTrace } from '@nachui/ui/ai/stack-trace';
import { Button } from '@nachui/ui/components/button';
import { Skeleton } from '@nachui/ui/components/skeleton';
import { ToggleGroup } from '@nachui/ui/components/toggle-group';
import { MonitorIcon } from '@nachui/ui/icons/monitor';
import { RefreshIcon } from '@nachui/ui/icons/refresh';
import { SmartphoneIcon } from '@nachui/ui/icons/smartphone';
import { TabletIcon } from '@nachui/ui/icons/tablet';
import { springs } from '@nachui/ui/lib/motion';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import * as React from 'react';
import { landIn, useEntrance } from '@/features/shell/motion';
import { COPY } from '@/lib/copy';
import type { ProjectFiles } from '@/lib/types';
import { usePreviewFrame, type PreviewError } from '../preview/use-preview-frame';

const WIDTHS = { desktop: '100%', tablet: '768px', phone: '390px' } as const;
type Device = keyof typeof WIDTHS;

export function errorReport(error: PreviewError): string {
  return [`${error.name}: ${error.message}`, error.stack ?? ''].join('\n').trim();
}

function BuildingSkeleton({ label }: { label: string }) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4 p-8 sm:p-10">
      <Skeleton className="h-7 w-44" />
      <Skeleton className="h-3.5 w-72 max-w-full" />
      <Skeleton className="mt-3 h-28 rounded-lg" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-24 rounded-lg" />
        <Skeleton className="h-24 rounded-lg" />
      </div>
      <Skeleton className="h-36 rounded-lg" />
      <Shimmer className="mx-auto mt-1 text-sm">{label}</Shimmer>
    </div>
  );
}

export function PreviewPanel({
  files,
  busy,
  onFix,
  fixUnavailable,
  hidden,
  toolbarStart,
  actions,
}: {
  files: ProjectFiles;
  busy: boolean;
  onFix?: (report: string) => void;
  fixUnavailable?: string;
  hidden?: boolean;
  toolbarStart?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const [device, setDevice] = React.useState<Device>('desktop');
  const [details, setDetails] = React.useState(false);
  const { frameRef, srcDoc, frameKey, status, error, reload, dismissError } =
    usePreviewFrame(files);
  const land = useEntrance(landIn);
  const [landed, setLanded] = React.useState(false);
  if (status === 'rendered' && !landed) setLanded(true);
  const [frame, animateFrame] = useAnimate<HTMLDivElement>();
  const reduced = useReducedMotion();

  const switchDevice = (next: Device) => {
    if (next === device) return;
    setDevice(next);
    if (!landed || !frame.current) return;
    if (reduced) {
      animateFrame(frame.current, { opacity: [0, 1] }, { duration: 0.12 });
      return;
    }
    animateFrame(frame.current, { scale: [0.96, 1] }, springs.gentle);
    animateFrame(
      frame.current,
      { opacity: [0, 1], filter: ['blur(6px)', 'blur(0px)'] },
      { duration: 0.22 },
    );
  };

  const working = busy || status === 'building' || status === 'loading';
  const waitingForFirst = !landed && status !== 'empty' && status !== 'error';

  return (
    <section aria-label="Preview" hidden={hidden} className="flex min-h-0 flex-1 flex-col">
      <div className="border-border flex h-12 shrink-0 items-center gap-2 border-b px-3">
        {toolbarStart}
        <ToggleGroup
          type="single"
          required
          size="sm"
          value={device}
          onValueChange={(value) => switchDevice((value || 'desktop') as Device)}
          aria-label="Preview width"
          className="ms-1 hidden rounded-full md:flex"
        >
          <ToggleGroup.Item value="desktop" aria-label="Desktop width" className="rounded-full">
            <MonitorIcon size={15} />
          </ToggleGroup.Item>
          <ToggleGroup.Item value="tablet" aria-label="Tablet width" className="rounded-full">
            <TabletIcon size={15} />
          </ToggleGroup.Item>
          <ToggleGroup.Item value="phone" aria-label="Phone width" className="rounded-full">
            <SmartphoneIcon size={15} />
          </ToggleGroup.Item>
        </ToggleGroup>
        <span aria-live="polite" className="flex min-w-0 flex-1 justify-center text-xs">
          {working && landed ? (
            <Shimmer className="truncate">
              {busy ? COPY.loading.updatingPreview : COPY.loading.buildingPreview}
            </Shimmer>
          ) : null}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Reload preview"
          className="size-8"
          onClick={reload}
        >
          <RefreshIcon size={15} />
        </Button>
        {actions}
      </div>
      <div className="bg-surface-muted studio-dots relative min-h-0 flex-1 overflow-auto p-3 sm:p-5">
        <motion.div
          ref={frame}
          initial={false}
          animate={landed ? 'visible' : 'hidden'}
          variants={land}
          className="bg-background mx-auto h-full min-h-[480px] overflow-hidden rounded-lg shadow-sm"
          style={{ maxWidth: WIDTHS[device] }}
        >
          {srcDoc ? (
            <iframe
              key={frameKey}
              ref={frameRef}
              title="Screen preview"
              sandbox="allow-scripts allow-forms"
              srcDoc={srcDoc}
              className="size-full border-0"
            />
          ) : null}
        </motion.div>
        <AnimatePresence>
          {waitingForFirst ? (
            <motion.div
              key="building"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
              className="absolute inset-3 sm:inset-5"
            >
              <div
                className="bg-background mx-auto h-full overflow-hidden rounded-lg shadow-sm"
                style={{ maxWidth: WIDTHS[device] }}
              >
                <BuildingSkeleton
                  label={busy ? COPY.loading.waitingForFile : COPY.loading.buildingPreview}
                />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        {status === 'empty' && !busy ? (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <p className="text-muted-foreground max-w-xs text-center text-sm">
              {COPY.preview.empty}
            </p>
          </div>
        ) : null}
        {error && !busy ? (
          <div className="bg-background/70 absolute inset-0 flex items-center justify-center p-4 backdrop-blur-sm sm:p-10">
            <div
              role="alert"
              aria-labelledby="preview-error-title"
              className="bg-card flex w-full max-w-xl flex-col gap-3 rounded-lg p-4 shadow-lg"
            >
              <div className="flex flex-col gap-1">
                <h2 id="preview-error-title" className="text-sm font-medium">
                  {COPY.preview.errorTitle}
                </h2>
                <p className="text-muted-strong text-sm">
                  {onFix ? COPY.preview.errorBody : (fixUnavailable ?? COPY.preview.errorBody)}
                </p>
              </div>
              {details ? (
                <StackTrace
                  stack={
                    error.stack && error.stack.includes(error.message)
                      ? error.stack
                      : errorReport(error)
                  }
                >
                  <StackTrace.Header>
                    <StackTrace.CopyButton />
                  </StackTrace.Header>
                  <StackTrace.Frames />
                </StackTrace>
              ) : null}
              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-expanded={details}
                  onClick={() => setDetails((value) => !value)}
                  className="me-auto"
                >
                  {details ? COPY.preview.hideDetails : COPY.preview.showDetails}
                </Button>
                <Button variant="outline" size="sm" onClick={dismissError}>
                  {COPY.preview.hide}
                </Button>
                {onFix ? (
                  <Button size="sm" onClick={() => onFix(errorReport(error))}>
                    {COPY.preview.fix}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
