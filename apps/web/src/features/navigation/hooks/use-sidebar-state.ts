import { useSyncExternalStore } from 'react';
import { COLLAPSED, SIDEBAR_STATE_KEY } from '../lib/sidebar-state';

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const isCollapsed = () => document.documentElement.dataset.docsSidebar === COLLAPSED;

function persist(collapsed: boolean) {
  try {
    if (collapsed) localStorage.setItem(SIDEBAR_STATE_KEY, COLLAPSED);
    else localStorage.removeItem(SIDEBAR_STATE_KEY);
  } catch {
    return;
  }
}

function setCollapsed(collapsed: boolean) {
  if (collapsed) document.documentElement.dataset.docsSidebar = COLLAPSED;
  else delete document.documentElement.dataset.docsSidebar;
  persist(collapsed);
  listeners.forEach((listener) => listener());
}

export function useSidebarState() {
  const collapsed = useSyncExternalStore(subscribe, isCollapsed, () => false);
  return { collapsed, toggle: () => setCollapsed(!collapsed) };
}
