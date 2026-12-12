'use client';

import { Tabs } from '@repo/ui/components/tabs';
import { ToggleGroup } from '@repo/ui/components/toggle-group';
import { cn } from '@repo/ui/lib/cn';
import { useTranslations } from 'next-intl';
import * as React from 'react';
import {
  describeElement,
  measureBox,
  readTokens,
  type ElementBox,
  type ElementInfo,
  type InfoKey,
  type Rect,
  type TokenTable,
} from './measure';
import { createMotionTrace, TRACE_HEIGHT, TRACE_WIDTH, type MotionTrace } from './motion-trace';
import { useSlowMotion } from './use-slow-motion';

export interface InspectorView {
  zoom: number;
  x: number;
  y: number;
}

export const INITIAL_VIEW: InspectorView = { zoom: 1, x: 0, y: 0 };

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 8;
const ZOOM_STEPS = [0.5, 1, 1.5, 2, 3, 4, 6, 8];
const SPEEDS = [1, 0.5, 0.25, 0.1];
const BOX_ROWS: InfoKey[] = ['size', 'padding', 'margin', 'gap', 'radius'];
const TYPE_ROWS: InfoKey[] = ['font', 'color', 'background', 'shadow', 'opacity'];

const TRACE_COLORS: Record<string, string> = {
  scale: 'var(--foreground)',
  x: 'var(--info)',
  y: 'var(--warning)',
  opacity: 'var(--muted-foreground)',
};

interface Snapshot {
  box: ElementBox | null;
  info: ElementInfo | null;
  trace: MotionTrace | null;
}

const EMPTY: Snapshot = { box: null, info: null, trace: null };

const pill =
  'focus-visible:ring-ring inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-40';
const pillOff = 'text-muted-foreground hover:text-foreground hover:bg-muted';

function clampZoom(zoom: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

function nextZoom(zoom: number, direction: 1 | -1) {
  const steps = direction > 0 ? ZOOM_STEPS : [...ZOOM_STEPS].reverse();
  return steps.find((value) => (direction > 0 ? value > zoom + 0.01 : value < zoom - 0.01)) ?? zoom;
}

function bands(box: ElementBox) {
  const { rect, scale, padding, margin } = box;
  const [pt, pr, pb, pl] = padding.map((value) => value * scale) as [
    number,
    number,
    number,
    number,
  ];
  const [mt, mr, mb, ml] = margin.map((value) => value * scale) as [number, number, number, number];
  return {
    padding: [
      { x: rect.x, y: rect.y, w: rect.w, h: pt },
      { x: rect.x, y: rect.y + rect.h - pb, w: rect.w, h: pb },
      { x: rect.x, y: rect.y + pt, w: pl, h: rect.h - pt - pb },
      { x: rect.x + rect.w - pr, y: rect.y + pt, w: pr, h: rect.h - pt - pb },
    ],
    margin: [
      { x: rect.x - ml, y: rect.y - mt, w: rect.w + ml + mr, h: mt },
      { x: rect.x - ml, y: rect.y + rect.h, w: rect.w + ml + mr, h: mb },
      { x: rect.x - ml, y: rect.y, w: ml, h: rect.h },
      { x: rect.x + rect.w, y: rect.y, w: mr, h: rect.h },
    ],
  };
}

function place(rect: Rect): React.CSSProperties {
  return { left: rect.x, top: rect.y, width: Math.max(0, rect.w), height: Math.max(0, rect.h) };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col">
      <h3 className="section-label text-muted-foreground mb-1">{title}</h3>
      {children}
    </section>
  );
}

function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-3.5 shrink-0 rounded-[4px] shadow-xs"
      style={{ background: color }}
    />
  );
}

function BoxModel({ box }: { box: ElementBox }) {
  const [pt, pr, pb, pl] = box.padding;
  const [mt, mr, mb, ml] = box.margin;
  const width = Math.round(box.rect.w / box.scale - pl - pr);
  const height = Math.round(box.rect.h / box.scale - pt - pb);
  const hasMargin = box.margin.some(Boolean);
  const side = 'absolute font-mono text-[11px] tabular-nums';
  const padding = (
    <div className="border-ring/60 relative rounded-[8px] border border-dashed bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--ring)_14%,transparent)_0_2px,transparent_2px_7px)] px-8 py-6 text-center">
      <span className={cn(side, 'text-muted-foreground start-2 top-1')}>padding</span>
      <span className={cn(side, 'inset-x-0 top-1')}>{Math.round(pt)}</span>
      <span className={cn(side, 'inset-x-0 bottom-1')}>{Math.round(pb)}</span>
      <span className={cn(side, 'start-2.5 top-1/2 -translate-y-1/2')}>{Math.round(pl)}</span>
      <span className={cn(side, 'end-2.5 top-1/2 -translate-y-1/2')}>{Math.round(pr)}</span>
      <div className="bg-secondary rounded-[4px] py-2 font-mono text-xs tabular-nums">
        {width} × {height}
      </div>
    </div>
  );
  return (
    <div className="bg-well rounded-sm p-3 inset-shadow-sm">
      {hasMargin ? (
        <div className="border-border-interactive relative rounded-[10px] border border-dashed px-7 py-6">
          <span className={cn(side, 'text-muted-foreground start-2 top-1')}>margin</span>
          <span className={cn(side, 'inset-x-0 top-1 text-center')}>{Math.round(mt)}</span>
          <span className={cn(side, 'inset-x-0 bottom-1 text-center')}>{Math.round(mb)}</span>
          <span className={cn(side, 'start-2 top-1/2 -translate-y-1/2')}>{Math.round(ml)}</span>
          <span className={cn(side, 'end-2 top-1/2 -translate-y-1/2')}>{Math.round(mr)}</span>
          {padding}
        </div>
      ) : (
        padding
      )}
    </div>
  );
}

type Tab = 'props' | 'element' | 'motion';
const CHIP_SPACE = 88;
const PANEL_SPACE = 384;

interface StageInspectorProps {
  /** The stage section: the overlay is drawn over it. */
  stage: HTMLElement;
  /** The area the demo is drawn in, where hover and panning are read. */
  demo: HTMLElement;
  /** The element that carries the zoom and the pan. */
  content: HTMLElement;
  view: InspectorView;
  onViewChange: (view: InspectorView) => void;
  /** Centers the view again; without it, back to 100%. */
  onReset?: () => void;
  /** The Props tab, when the stage shows a solo. Without it the tab is gone. */
  props?: React.ReactNode;
}

/**
 * The stage with an inspector beside it. Whatever part of the demo is under
 * the pointer gets its box drawn over it, and the panel reads it: size,
 * spacing and radius with their classes, type and colors as tokens, its
 * state attributes, its transitions, and a trace of how it last moved. The
 * demo stays usable, zoomable and, through the speed control, slower.
 */
export function StageInspector({
  stage,
  demo,
  content,
  view,
  onViewChange,
  onReset,
  props,
}: StageInspectorProps) {
  const t = useTranslations('docs.stage.inspector');
  const [speed, setSpeed] = React.useState(1);
  const speedId = React.useId();
  const [chosenTab, setTab] = React.useState<Tab>('props');
  const tab: Tab = chosenTab === 'props' && !props ? 'element' : chosenTab;
  const [snapshot, setSnapshot] = React.useState<Snapshot>(EMPTY);
  const [panel, setPanel] = React.useState<HTMLElement | null>(null);
  const [zoomBar, setZoomBar] = React.useState<HTMLElement | null>(null);
  const target = React.useRef<HTMLElement | null>(null);
  const viewRef = React.useRef(view);
  const tokens = React.useRef<TokenTable | null>(null);

  useSlowMotion(speed, panel);

  React.useEffect(() => {
    const parts = [panel, zoomBar].filter((part): part is HTMLElement => part !== null);
    const keep = (event: Event) => event.stopPropagation();
    parts.forEach((part) => part.addEventListener('pointerdown', keep));
    return () => parts.forEach((part) => part.removeEventListener('pointerdown', keep));
  }, [panel, zoomBar]);

  React.useEffect(() => {
    viewRef.current = view;
  }, [view]);

  React.useEffect(() => {
    const refresh = () => {
      tokens.current = readTokens();
    };
    refresh();
    const observer = new MutationObserver(refresh);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    let drag: { x: number; y: number; pointerId: number } | null = null;

    const onPointerMove = (event: PointerEvent) => {
      if (drag && event.pointerId === drag.pointerId) {
        onViewChange({ ...viewRef.current, x: event.clientX - drag.x, y: event.clientY - drag.y });
        return;
      }
      const element = event.target;
      if (
        element instanceof HTMLElement &&
        element !== demo &&
        element !== content &&
        content.contains(element)
      ) {
        target.current = element;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.target !== demo && event.target !== content) return;
      drag = {
        x: event.clientX - viewRef.current.x,
        y: event.clientY - viewRef.current.y,
        pointerId: event.pointerId,
      };
      demo.setPointerCapture(event.pointerId);
      demo.dataset.panning = '';
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      drag = null;
      delete demo.dataset.panning;
    };

    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const current = viewRef.current;
      onViewChange({
        ...current,
        zoom: clampZoom(current.zoom * Math.exp(-event.deltaY * 0.01)),
      });
    };

    demo.addEventListener('pointermove', onPointerMove);
    demo.addEventListener('pointerdown', onPointerDown);
    demo.addEventListener('pointerup', onPointerUp);
    demo.addEventListener('pointercancel', onPointerUp);
    demo.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      demo.removeEventListener('pointermove', onPointerMove);
      demo.removeEventListener('pointerdown', onPointerDown);
      demo.removeEventListener('pointerup', onPointerUp);
      demo.removeEventListener('pointercancel', onPointerUp);
      demo.removeEventListener('wheel', onWheel);
      delete demo.dataset.panning;
    };
  }, [demo, content, onViewChange]);

  React.useEffect(() => {
    const trace = createMotionTrace();
    let frame = 0;
    let previous = '';
    const measure = (now: number) => {
      frame = requestAnimationFrame(measure);
      const origin = stage.getBoundingClientRect();
      const element = target.current?.isConnected ? target.current : null;
      const next: Snapshot = {
        box: element ? measureBox(element, origin) : null,
        info: element && tokens.current ? describeElement(element, tokens.current, content) : null,
        trace: trace(element, content.getBoundingClientRect(), viewRef.current.zoom, content, now),
      };
      const serialized = JSON.stringify(next);
      if (serialized === previous) return;
      previous = serialized;
      setSnapshot(next);
    };
    frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [stage, content]);

  const zoomBy = (direction: 1 | -1) =>
    onViewChange({ ...view, zoom: nextZoom(view.zoom, direction) });
  const selectUp = (up: number) => {
    let node = target.current;
    for (let step = 0; step < up && node; step += 1) node = node.parentElement;
    if (node && node !== content && content.contains(node)) target.current = node;
  };
  const { box, info, trace } = snapshot;
  const boxBands = box ? bands(box) : null;
  const rowsOf = (keys: InfoKey[]) => info?.rows.filter((row) => keys.includes(row.key)) ?? [];

  const stageWidth = stage.clientWidth;
  const chip = box
    ? box.rect.x + box.rect.w + 8 + CHIP_SPACE <= stageWidth - PANEL_SPACE
      ? { left: box.rect.x + box.rect.w + 8, top: box.rect.y + box.rect.h / 2, y: '-50%' }
      : box.rect.x - 8 - CHIP_SPACE >= 0
        ? { left: box.rect.x - 8, top: box.rect.y + box.rect.h / 2, y: '-50%', x: '-100%' }
        : { left: box.rect.x, top: box.rect.y + box.rect.h + 6, y: '0' }
    : null;
  const tabs: { id: Tab; label: string }[] = [
    ...(props ? [{ id: 'props' as const, label: t('tabs.props') }] : []),
    { id: 'element', label: t('tabs.element') },
    { id: 'motion', label: t('tabs.motion') },
  ];
  const footer = { props: t('propsHint'), element: t('hint'), motion: t('motionHint') }[tab];

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-lg"
      >
        {boxBands && box && (
          <>
            {boxBands.margin.map((rect, index) => (
              <div key={`margin-${index}`} className="bg-warning/20 absolute" style={place(rect)} />
            ))}
            {[...boxBands.padding, ...box.gaps].map((rect, index) => (
              <div
                key={`padding-${index}`}
                className="absolute bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--ring)_30%,transparent)_0_1.5px,transparent_1.5px_7px)]"
                style={place(rect)}
              />
            ))}
            <div
              className="outline-ring absolute rounded-[3px] outline-[1.5px]"
              style={place(box.rect)}
            />
            {chip && (
              <span
                className="bg-primary text-primary-foreground absolute rounded-full px-2 font-mono text-[11px] leading-6 font-medium whitespace-nowrap tabular-nums"
                style={{ left: chip.left, top: chip.top, translate: `${chip.x ?? '0'} ${chip.y}` }}
              >
                {info?.rows[0]?.value}
              </span>
            )}
          </>
        )}
      </div>

      <div
        ref={setZoomBar}
        role="group"
        aria-label={t('zoomLabel')}
        className="bg-popover absolute start-3 bottom-3 z-20 flex items-center gap-0.5 rounded-full p-1 shadow-md"
      >
        <button
          type="button"
          aria-label={t('zoomOut')}
          onClick={() => zoomBy(-1)}
          disabled={view.zoom <= MIN_ZOOM}
          className={cn(pill, pillOff, 'w-8 px-0')}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
          </svg>
        </button>
        <output className="min-w-12 text-center font-mono text-xs tabular-nums">
          {Math.round(view.zoom * 100)}%
        </output>
        <button
          type="button"
          aria-label={t('zoomIn')}
          onClick={() => zoomBy(1)}
          disabled={view.zoom >= MAX_ZOOM}
          className={cn(pill, pillOff, 'w-8 px-0')}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M12 5v14" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => (onReset ? onReset() : onViewChange(INITIAL_VIEW))}
          className={cn(pill, pillOff)}
        >
          {t('reset')}
        </button>
      </div>

      <aside
        ref={setPanel}
        aria-label={t('panel')}
        className="bg-popover text-popover-foreground absolute end-3 top-3 bottom-3 z-20 flex w-[22.5rem] flex-col overflow-hidden rounded-lg text-sm shadow-md"
      >
        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as Tab)}
          size="sm"
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <div className="p-3 pb-0">
            <Tabs.List className="grid w-full auto-cols-fr grid-flow-col">
              {tabs.map((item) => (
                <Tabs.Trigger key={item.id} value={item.id}>
                  {item.label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {props && (
              <Tabs.Content value="props" className="mt-0">
                {props}
              </Tabs.Content>
            )}

            <Tabs.Content value="element" className="mt-0 flex flex-col gap-5">
              {info && box ? (
                <>
                  <div className="flex items-center gap-2">
                    <nav aria-label={t('path')} className="min-w-0 flex-1">
                      <ol className="text-muted-foreground flex flex-wrap items-center gap-x-1 text-[13px]">
                        {info.crumbs.map((crumb, index) => (
                          <li
                            key={`${crumb.up}-${crumb.label}`}
                            className="flex items-center gap-1"
                          >
                            {index > 0 && <span aria-hidden="true">›</span>}
                            {crumb.up === 0 ? (
                              <span aria-current="true" className="text-foreground font-medium">
                                {crumb.label}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => selectUp(crumb.up)}
                                className="hover:text-foreground focus-visible:ring-ring rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                              >
                                {crumb.label}
                              </button>
                            )}
                          </li>
                        ))}
                      </ol>
                    </nav>
                    {info.crumbs.at(-1)?.label !== info.tag && (
                      <span className="bg-secondary text-muted-strong shrink-0 rounded-full px-2 font-mono text-[11px] leading-5">
                        {info.tag}
                      </span>
                    )}
                  </div>

                  <BoxModel box={box} />

                  {[
                    { title: t('box'), rows: rowsOf(BOX_ROWS) },
                    { title: t('type'), rows: rowsOf(TYPE_ROWS) },
                  ].map(
                    (group) =>
                      group.rows.length > 0 && (
                        <Section key={group.title} title={group.title}>
                          <dl className="flex flex-col">
                            {group.rows.map((row) => (
                              <div
                                key={row.key}
                                className="flex min-h-8 items-center justify-between gap-3"
                              >
                                <dt className="text-muted-foreground shrink-0">
                                  {t(`rows.${row.key}`)}
                                </dt>
                                <dd className="flex min-w-0 items-center gap-2 text-end font-mono text-xs">
                                  {row.swatch && <Swatch color={row.swatch} />}
                                  <span className="truncate">{row.hint ?? row.value}</span>
                                  {row.hint && (
                                    <span className="text-muted-foreground shrink-0">
                                      {row.value}
                                    </span>
                                  )}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </Section>
                      ),
                  )}

                  {info.attributes.length > 0 && (
                    <Section title={t('state')}>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {info.attributes.map((attribute) => (
                          <span
                            key={attribute}
                            className="bg-secondary rounded-full px-2 font-mono text-[11px] leading-5 break-all"
                          >
                            {attribute}
                          </span>
                        ))}
                      </div>
                    </Section>
                  )}
                </>
              ) : (
                <p className="text-muted-foreground py-8 text-center text-[13px]">
                  {t('pointHint')}
                </p>
              )}
            </Tabs.Content>

            <Tabs.Content value="motion" className="mt-0 flex flex-col gap-4">
              <div className="bg-well rounded-sm p-3 inset-shadow-sm">
                {trace ? (
                  <>
                    <svg
                      viewBox={`0 0 ${TRACE_WIDTH} ${TRACE_HEIGHT}`}
                      className="h-32 w-full"
                      role="img"
                      aria-label={t('duration', { ms: Math.round(trace.duration * speed) })}
                    >
                      {trace.channels.map((channel) => (
                        <polyline
                          key={channel.key}
                          points={channel.points}
                          fill="none"
                          stroke={TRACE_COLORS[channel.key]}
                          strokeWidth="2"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      ))}
                    </svg>
                    <p className="text-muted-foreground mt-1 font-mono text-[11px]">
                      {t('duration', { ms: Math.round(trace.duration * speed) })}
                    </p>
                  </>
                ) : (
                  <p className="text-muted-foreground py-10 text-center text-[13px]">
                    {t('traceEmpty')}
                  </p>
                )}
              </div>
              {trace && (
                <ul className="flex flex-col">
                  {trace.channels.map((channel) => (
                    <li
                      key={channel.key}
                      className="flex min-h-8 items-center justify-between gap-3"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-0.5 w-3 rounded-full"
                          style={{ background: TRACE_COLORS[channel.key] }}
                        />
                        {t(`channels.${channel.key}`)}
                      </span>
                      <span className="font-mono text-xs tabular-nums">
                        {channel.from} → {channel.peak ? `${channel.peak} → ` : ''}
                        {channel.to}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {info && (
                <Section title={t('transitions')}>
                  {info.motion.length > 0 ? (
                    info.motion.map((line) => (
                      <p key={line} className="py-1 font-mono text-xs break-words">
                        {line}
                      </p>
                    ))
                  ) : (
                    <p className="text-muted-foreground py-1">{t('still')}</p>
                  )}
                </Section>
              )}
              <div className="border-rule flex items-center justify-between gap-3 border-t pt-4">
                <span id={`${speedId}-label`}>{t('speedLabel')}</span>
                <ToggleGroup
                  type="single"
                  required
                  size="sm"
                  aria-labelledby={`${speedId}-label`}
                  value={String(speed)}
                  onValueChange={(value) => value && setSpeed(Number(value))}
                >
                  {SPEEDS.map((value) => (
                    <ToggleGroup.Item
                      key={value}
                      value={String(value)}
                      className="px-2 font-mono text-xs"
                    >
                      {value}×
                    </ToggleGroup.Item>
                  ))}
                </ToggleGroup>
              </div>
            </Tabs.Content>
          </div>
        </Tabs>

        <p className="border-rule text-muted-foreground border-t px-5 py-3 text-xs leading-relaxed">
          {footer}
        </p>
      </aside>
    </>
  );
}
