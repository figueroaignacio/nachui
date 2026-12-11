import type { DocItem, DocSection } from '@/lib/definitions';
import { BookIcon } from '@repo/ui/icons/book';
import { GridIcon } from '@repo/ui/icons/grid';
import { ImageIcon } from '@repo/ui/icons/image';
import { LayersIcon } from '@repo/ui/icons/layers';
import { LayoutIcon } from '@repo/ui/icons/layout';
import { LayoutGridIcon } from '@repo/ui/icons/layout-grid';
import { RocketIcon } from '@repo/ui/icons/rocket';
import { WandIcon } from '@repo/ui/icons/wand';

export const ALL_SECTIONS = 'all';

export type SectionIcon = React.ComponentType<{ size?: number }>;

export interface SectionFilter {
  id: string;
  label: string;
  Icon: SectionIcon;
}

const ICON_BY_HREF: Record<string, SectionIcon> = {
  '/docs': RocketIcon,
  '/docs/installation': BookIcon,
  '/docs/elements/ui/': LayoutGridIcon,
  '/docs/elements/layout/': LayoutIcon,
  '/docs/elements/ai/': WandIcon,
  '/docs/elements/hybrids/': LayersIcon,
  '/docs/elements/icons': ImageIcon,
};

function iconOf(section: DocSection): SectionIcon {
  const first = section.items[0]?.href ?? '';
  const match = Object.keys(ICON_BY_HREF).find((prefix) =>
    prefix.endsWith('/') ? first.startsWith(prefix) : first === prefix,
  );
  return (match && ICON_BY_HREF[match]) || BookIcon;
}

function labelOf(section: DocSection, index: number): string {
  return index === 0 ? (section.items[0]?.title ?? section.title) : section.title;
}

export function sectionOf(sections: DocSection[], pathname: string): string {
  const exact = sections.find((section) => section.items.some((item) => item.href === pathname));
  if (exact) return exact.id;
  const byPrefix = sections.find((section) =>
    section.items.some((item) => item.href !== '/docs' && pathname.startsWith(`${item.href}/`)),
  );
  return byPrefix?.id ?? ALL_SECTIONS;
}

export interface SidebarGroup {
  id: string;
  label?: string;
  items: DocItem[];
}

const LETTER_GROUPS_FROM = 12;

function initialOf(title: string, locale: string): string {
  return title.normalize('NFD').replace(/\p{M}/gu, '').charAt(0).toLocaleUpperCase(locale);
}

function isAlphabetical(items: DocItem[], locale: string): boolean {
  return items.every((item, index) => {
    const previous = items[index - 1];
    return !previous || previous.title.localeCompare(item.title, locale) <= 0;
  });
}

export function sidebarGroups(
  sections: DocSection[],
  filter: string,
  locale: string,
): SidebarGroup[] {
  if (filter === ALL_SECTIONS) {
    return sections.map((section) => ({
      id: section.id,
      label: section.title,
      items: section.items,
    }));
  }
  const section = sections.find((candidate) => candidate.id === filter);
  if (!section) return [];
  if (section.items.length < LETTER_GROUPS_FROM || !isAlphabetical(section.items, locale)) {
    return [{ id: section.id, items: section.items }];
  }
  const groups: SidebarGroup[] = [];
  for (const item of section.items) {
    const letter = initialOf(item.title, locale);
    const last = groups[groups.length - 1];
    if (last?.label === letter) last.items.push(item);
    else groups.push({ id: `${section.id}-${letter}`, label: letter, items: [item] });
  }
  return groups;
}

export function buildSectionFilters(sections: DocSection[], allLabel: string): SectionFilter[] {
  return [
    { id: ALL_SECTIONS, label: allLabel, Icon: GridIcon },
    ...sections.map((section, index) => ({
      id: section.id,
      label: labelOf(section, index),
      Icon: iconOf(section),
    })),
  ];
}

function offsetWithin(container: HTMLElement, element: HTMLElement): number {
  return (
    element.getBoundingClientRect().top -
    container.getBoundingClientRect().top +
    container.scrollTop
  );
}

export function scrollToSection(
  container: HTMLElement,
  id: string,
  behavior: ScrollBehavior,
  offset = 0,
) {
  const target = container.querySelector<HTMLElement>(`[data-section="${CSS.escape(id)}"]`);
  if (!target) return;
  container.scrollTo({ top: Math.max(0, offsetWithin(container, target) - offset), behavior });
}

export function revealActiveLink(container: HTMLElement, offset = 0, visibleRatio = 1): boolean {
  const link = container.querySelector<HTMLElement>('[aria-current="page"]');
  if (!link) return false;
  const top = offsetWithin(container, link);
  const bottom = top + link.offsetHeight;
  const viewTop = container.scrollTop + offset;
  const viewBottom = container.scrollTop + container.clientHeight * visibleRatio;
  if (top >= viewTop && bottom <= viewBottom) return true;
  const visibleHeight = container.clientHeight * visibleRatio - offset;
  container.scrollTo({
    top: Math.max(0, top - offset - (visibleHeight - link.offsetHeight) / 2),
    behavior: 'instant',
  });
  return true;
}

export function sectionAtScroll(container: HTMLElement, offset = 0): string | undefined {
  const sections = Array.from(container.querySelectorAll<HTMLElement>('[data-section]'));
  if (sections.length === 0) return undefined;
  const atBottom =
    container.scrollTop + container.clientHeight >= container.scrollHeight - 2 &&
    container.scrollTop > 0;
  if (atBottom) return sections[sections.length - 1]?.dataset.section;
  const line = container.scrollTop + offset + 8;
  const passed = sections.filter((section) => offsetWithin(container, section) <= line);
  return (passed[passed.length - 1] ?? sections[0])?.dataset.section;
}
