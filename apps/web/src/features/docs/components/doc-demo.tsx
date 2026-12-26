'use client';

import { DEMO_COMPONENTS } from '@/generated/demo-registry';
import * as React from 'react';

const lazyDemos = new Map<string, React.LazyExoticComponent<React.ComponentType>>();

function getLazyDemo(component: string, demo: string) {
  const key = `${component}/${demo}`;
  const cached = lazyDemos.get(key);
  if (cached) return cached;

  const load = DEMO_COMPONENTS[component]?.[demo];
  if (!load) return null;

  const created = React.lazy(() => load().then((loaded) => ({ default: loaded })));
  lazyDemos.set(key, created);
  return created;
}

interface DocDemoProps {
  component: string;
  demo: string;
}

export function DocDemo({ component, demo }: DocDemoProps) {
  const lazyDemo = getLazyDemo(component, demo);
  return lazyDemo && <React.Suspense>{React.createElement(lazyDemo)}</React.Suspense>;
}
