'use client';

import { ThemeToggle } from '@/components/common/theme-toggle';
import { useChatStore } from '@/features/chat/store/chat-store';
import { CodeIcon } from '@repo/ui/icons/code';
import { PlayFilledIcon } from '@repo/ui/icons/play-filled';
import { ChevronDownIcon } from '@repo/ui/icons/chevron-down';
import { SparklesIcon } from '@repo/ui/icons/sparkles';
import { cn } from '@repo/ui/lib/cn';
import { useTranslations } from 'next-intl';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { SoloProps, ViewSwitch } from './inspector/solo-controls';
import { SOLOS } from './inspector/solos';
import { initialValues, type SoloDefinition, type SoloValue } from './inspector/solos/define';
import { INITIAL_VIEW, StageInspector, type InspectorView } from './inspector/stage-inspector';

type StageMode = 'code' | 'stage';

interface StageContextValue {
  defaultKey: string;
  mode: StageMode;
  /** The row that hands the stage demo's source to the code panel. */
  codeOwner: string | null;
  claimCode: (id: string) => () => void;
  codeOutlet: HTMLElement | null;
}

const StageContext = React.createContext<StageContextValue | null>(null);

/** Null outside a component page, where previews keep drawing inline. */
export function useDemoStage() {
  return React.useContext(StageContext);
}

const toolButton =
  'text-muted-foreground hover:text-foreground hover:bg-muted aria-pressed:bg-secondary aria-pressed:shadow-xs aria-pressed:text-foreground focus-visible:ring-ring inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-full px-2 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none';

const PLAYBACK_EVENT = 'playback:play';

interface PlayButtonProps {
  /** Where to look for a demo that can play itself through its states. */
  container: HTMLElement | null;
  className?: string;
}

/**
 * Plays a demo from the start. It only shows up when the demo inside
 * `container` marks itself with `data-playback`, which the animated demos do
 * through `usePlayback`; everything else has nothing to play.
 */
function PlayButton({ container, className }: PlayButtonProps) {
  const t = useTranslations('docs.stage');
  const [target, setTarget] = React.useState<Element | null>(null);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(() => {
    if (!container) return;
    const sync = () => {
      const element = container.querySelector('[data-playback]');
      setTarget(element);
      setPlaying(element?.getAttribute('data-playback') === 'playing');
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-playback'],
    });
    return () => observer.disconnect();
  }, [container]);

  if (!target) return null;

  return (
    <div className={cn('bg-popover absolute z-10 rounded-full p-1 shadow-md', className)}>
      <button
        type="button"
        disabled={playing}
        onClick={() => target.dispatchEvent(new CustomEvent(PLAYBACK_EVENT))}
        className={cn(
          toolButton,
          'bg-secondary text-foreground cursor-pointer gap-2 px-3.5 transition-[color,background-color,transform] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.94] disabled:cursor-default disabled:opacity-60',
        )}
      >
        <PlayFilledIcon size={12} aria-hidden="true" />
        {playing ? t('playing') : t('play')}
      </button>
    </div>
  );
}

interface DemoStageProps {
  title: string;
  /** Absolute URL of the page, handed to the assistant when asked to explain it. */
  url: string;
  /** `component/demo` of the demo the server already drew on the stage. */
  defaultKey: string;
  defaultDemo: React.ReactNode;
  /** Anchor of the installation section in the doc, when the page has one. */
  installHref?: string;
  /** The component's key in the solo registry, for the inspector's view of it on its own. */
  soloKey?: string;
  /** The documentation column: the page header and its MDX body. */
  children: React.ReactNode;
}

/**
 * A component page as a workbench. One demo runs on a stage that takes the whole
 * of the first screen, with the doc under it; every other demo is drawn in
 * the doc with its own code. The toolbar opens the code of the stage demo
 * next to it and jumps down to the doc.
 */
export function DemoStage({
  title,
  url,
  defaultKey,
  defaultDemo,
  installHref,
  soloKey,
  children,
}: DemoStageProps) {
  const t = useTranslations('docs.stage');
  const tActions = useTranslations('components.explainButton');
  const triggerExplanation = useChatStore((state) => state.triggerExplanation);
  const [mode, setMode] = React.useState<StageMode>('stage');
  const [codeOutlet, setCodeOutlet] = React.useState<HTMLElement | null>(null);
  const [demoBox, setDemoBox] = React.useState<HTMLElement | null>(null);
  const [stageBox, setStageBox] = React.useState<HTMLElement | null>(null);
  const [demoContent, setDemoContent] = React.useState<HTMLElement | null>(null);
  const [inspecting, setInspecting] = React.useState(false);
  const [view, setView] = React.useState<InspectorView>(INITIAL_VIEW);
  const [solo, setSolo] = React.useState<SoloDefinition | null>(null);
  const [soloValues, setSoloValues] = React.useState<Record<string, SoloValue>>({});
  const [showSolo, setShowSolo] = React.useState(true);
  const loadSolo = soloKey ? SOLOS[soloKey] : undefined;

  React.useEffect(() => {
    if (!inspecting || !loadSolo || solo) return;
    let cancelled = false;
    void loadSolo().then(({ default: loaded }) => {
      if (cancelled) return;
      setSolo(loaded);
      setSoloValues(initialValues(loaded));
    });
    return () => {
      cancelled = true;
    };
  }, [inspecting, loadSolo, solo]);

  const soloShown = inspecting && showSolo && solo !== null;
  const setSoloValue = React.useCallback((key: string, value: SoloValue) => {
    setSoloValues((current) => ({ ...current, [key]: value }));
  }, []);

  const fitView = React.useCallback(() => {
    const element = demoContent?.firstElementChild;
    if (!soloShown || !demoBox || !(element instanceof HTMLElement)) return INITIAL_VIEW;
    const style = getComputedStyle(demoBox);
    const width =
      demoBox.clientWidth -
      parseFloat(style.paddingInlineStart) -
      parseFloat(style.paddingInlineEnd);
    const height =
      demoBox.clientHeight -
      parseFloat(style.paddingBlockStart) -
      parseFloat(style.paddingBlockEnd);
    const fit = Math.min(
      (width * 0.6) / Math.max(1, element.offsetWidth),
      (height * 0.6) / Math.max(1, element.offsetHeight),
    );
    return { zoom: Math.min(2.5, Math.max(1, Math.floor(fit * 4) / 4)), x: 0, y: 0 };
  }, [soloShown, demoBox, demoContent]);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setView(fitView()));
    return () => cancelAnimationFrame(frame);
  }, [fitView, solo]);
  const soloKeyOf = Object.entries(soloValues)
    .filter(([key]) => key.startsWith('default'))
    .map(([key, value]) => `${key}:${String(value)}`)
    .join('|');

  const [codeOwner, setCodeOwner] = React.useState<string | null>(null);

  const claimCode = React.useCallback((id: string) => {
    setCodeOwner((current) => current ?? id);
    return () => setCodeOwner((current) => (current === id ? null : current));
  }, []);

  const value = React.useMemo(
    () => ({ defaultKey, mode, codeOwner, claimCode, codeOutlet }),
    [defaultKey, mode, codeOwner, claimCode, codeOutlet],
  );

  return (
    <StageContext value={value}>
      <div
        data-stage-shell
        data-stage-mode={mode}
        className="grid min-w-0 gap-2.5 transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none lg:grid-cols-[minmax(0,1fr)_0rem] lg:gap-x-0 lg:data-[stage-mode=code]:grid-cols-[minmax(0,1fr)_minmax(0,44%)] lg:data-[stage-mode=code]:gap-x-2.5"
      >
        <section
          ref={setStageBox}
          aria-label={t('label', { title })}
          className="bg-island relative flex h-[calc(100svh-1rem)] scroll-mt-(--site-header-height) flex-col rounded-lg shadow-xs lg:h-[calc(100svh-1.25rem)]"
        >
          <div
            className={cn(
              'relative z-20 flex items-center justify-end gap-2 p-3',
              inspecting && 'lg:pe-[24rem]',
            )}
          >
            {inspecting && solo && (
              <ViewSwitch active={showSolo} onActiveChange={setShowSolo} className="me-auto" />
            )}
            <div
              role="toolbar"
              aria-label={t('toolbar')}
              className="bg-popover flex shrink-0 items-center gap-0.5 rounded-full p-1 shadow-md"
            >
              {installHref && (
                <a href={installHref} className={cn(toolButton, 'text-foreground px-3')}>
                  {t('install')}
                </a>
              )}
              <button
                type="button"
                onClick={() => triggerExplanation(title, tActions('prompt', { page: title, url }))}
                className={cn(toolButton, 'px-3')}
              >
                <SparklesIcon size={14} aria-hidden="true" />
                <span className="max-sm:sr-only">{tActions('label')}</span>
              </button>
              <a href="#stage-doc" aria-label={t('doc')} title={t('doc')} className={toolButton}>
                <ChevronDownIcon size={15} aria-hidden="true" />
              </a>
              <button
                type="button"
                aria-label={t('inspector.toggle')}
                title={t('inspector.toggle')}
                aria-pressed={inspecting}
                onClick={() => setInspecting((current) => !current)}
                className={cn(toolButton, 'max-lg:hidden')}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m20.5 20.5-4.9-4.9M11 8v6M8 11h6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label={t('code')}
                title={t('code')}
                aria-pressed={mode === 'code'}
                onClick={() => setMode((current) => (current === 'code' ? 'stage' : 'code'))}
                className={toolButton}
              >
                <CodeIcon size={15} aria-hidden="true" />
              </button>
              <ThemeToggle />
            </div>
          </div>

          <div
            ref={setDemoBox}
            data-no-select
            data-inspecting={inspecting || undefined}
            className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-6 data-inspecting:cursor-grab data-inspecting:overflow-hidden data-inspecting:pe-[24rem] data-inspecting:data-panning:cursor-grabbing sm:p-10"
            style={
              inspecting
                ? {
                    backgroundImage:
                      'radial-gradient(color-mix(in oklab, var(--foreground) 18%, transparent) 1px, transparent 1px)',
                    backgroundSize: `${16 * view.zoom}px ${16 * view.zoom}px`,
                    backgroundPosition: `calc(50% + ${view.x}px) calc(50% + ${view.y}px)`,
                  }
                : undefined
            }
          >
            <div
              ref={setDemoContent}
              className="flex w-full min-w-0 items-center justify-center *:min-w-0"
              style={
                inspecting
                  ? { transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }
                  : undefined
              }
            >
              {soloShown ? (
                <React.Fragment key={soloKeyOf}>
                  {solo.render(soloValues, setSoloValue)}
                </React.Fragment>
              ) : (
                defaultDemo
              )}
            </div>
          </div>
          {inspecting && stageBox && demoBox && demoContent && (
            <StageInspector
              stage={stageBox}
              demo={demoBox}
              content={demoContent}
              view={view}
              onViewChange={setView}
              onReset={() => setView(fitView())}
              props={
                soloShown ? (
                  <SoloProps solo={solo} values={soloValues} onValuesChange={setSoloValues} />
                ) : undefined
              }
            />
          )}
          <PlayButton
            container={demoBox}
            className={
              inspecting
                ? 'start-3 top-16'
                : 'start-1/2 bottom-4 -translate-x-1/2 rtl:translate-x-1/2'
            }
          />
        </section>

        <aside
          aria-label={t('code')}
          inert={mode !== 'code'}
          className={cn(
            'bg-code min-w-0 overflow-hidden rounded-lg lg:h-[calc(100svh-1.25rem)]',
            mode === 'code' ? 'max-lg:max-h-[70svh]' : 'max-lg:hidden lg:invisible',
          )}
        >
          <div ref={setCodeOutlet} className="h-full overflow-auto **:max-h-none" />
        </aside>

        <div
          id="stage-doc"
          className="mx-auto w-full max-w-3xl min-w-0 scroll-mt-(--site-header-height) pt-6 lg:col-span-full xl:pt-10"
        >
          {children}
        </div>
      </div>
    </StageContext>
  );
}

interface StageRowProps {
  /** `component/demo`, unique on the page. */
  demoKey: string;
  demo: React.ReactNode;
  /** The highlighted source, collapsed, shown under the demo. */
  code: React.ReactNode;
  /** The same source in full, for the code panel of the stage demo. */
  fullCode: React.ReactNode;
}

/**
 * One demo of the page, as the doc lists it: the demo, live, and its source
 * under it. The first row of the demo the stage opens with draws nothing: it
 * only hands its source to the code panel. A page that lists that demo again
 * further down gets it as a normal row.
 */
export function StageRow({ demoKey, demo, code, fullCode }: StageRowProps) {
  const stage = useDemoStage();
  const [demoBox, setDemoBox] = React.useState<HTMLElement | null>(null);
  const id = React.useId();
  const isDefault = stage ? demoKey === stage.defaultKey : false;
  const claimCode = stage?.claimCode;

  React.useEffect(() => {
    if (!isDefault || !claimCode) return;
    return claimCode(id);
  }, [isDefault, claimCode, id]);

  if (!stage) return null;

  if (isDefault && (stage.codeOwner === null || stage.codeOwner === id)) {
    return stage.mode === 'code' && stage.codeOutlet
      ? createPortal(fullCode, stage.codeOutlet)
      : null;
  }

  return (
    <div className="bg-island relative rounded-lg p-1.5 shadow-xs">
      <div
        ref={setDemoBox}
        data-no-select
        className="flex min-h-44 items-center justify-center overflow-x-auto px-4 py-10 *:min-w-0 sm:px-8"
      >
        {demo}
      </div>
      <PlayButton container={demoBox} className="end-3 top-3" />
      {code ? <div className="bg-code overflow-hidden rounded-md">{code}</div> : null}
    </div>
  );
}

interface StagePreviewProps extends StageRowProps {
  /** What a page without a stage draws instead: the demo inline with its code. */
  fallback: React.ReactNode;
}

/** A doc preview that becomes a stage row on component pages. */
export function StagePreview({ fallback, ...row }: StagePreviewProps) {
  return useDemoStage() ? <StageRow {...row} /> : fallback;
}
