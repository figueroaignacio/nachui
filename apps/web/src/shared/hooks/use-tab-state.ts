'use client';

import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_PREFIX = 'nachui:tab:';
const CHANGE_EVENT = 'nachui:tab-state';

interface TabStateOptions<T extends string> {
  values: readonly T[];
  defaultValue: T;
  storageKey?: string;
  param?: string;
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readStorage(key: string) {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, value);
  } catch {
    return;
  }
}

export function pickTabValue<T extends string>(
  values: readonly T[],
  defaultValue: T,
  candidates: readonly (string | null)[],
): T {
  for (const candidate of candidates) {
    if (values.includes(candidate as T)) return candidate as T;
  }
  return defaultValue;
}

export function withTabParam(href: string, param: string, next: string, defaultValue: string) {
  const url = new URL(href);
  if (next === defaultValue) url.searchParams.delete(param);
  else url.searchParams.set(param, next);
  return url;
}

export function useTabState<T extends string>({
  values,
  defaultValue,
  storageKey,
  param,
}: TabStateOptions<T>) {
  const isValue = useCallback(
    (value: string | null): value is T => values.includes(value as T),
    [values],
  );

  const getSnapshot = useCallback(
    () =>
      pickTabValue(values, defaultValue, [
        param ? new URLSearchParams(window.location.search).get(param) : null,
        storageKey ? readStorage(storageKey) : null,
      ]),
    [values, param, storageKey, defaultValue],
  );

  const value = useSyncExternalStore(subscribe, getSnapshot, () => defaultValue);

  const setValue = useCallback(
    (next: string) => {
      if (!isValue(next)) return;
      if (storageKey) writeStorage(storageKey, next);
      if (param) {
        const url = withTabParam(window.location.href, param, next, defaultValue);
        window.history.replaceState(window.history.state, '', url);
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [isValue, storageKey, param, defaultValue],
  );

  return [value, setValue] as const;
}
