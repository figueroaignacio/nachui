import type { DocItem, DocSection, SearchResultItem } from '@/lib/definitions';

/** The section of `docs.json` with the pages that open the docs. */
const START = 'start';
const DOCS_ROOT = '/docs';

export interface DocsLink extends DocItem {
  /** The page that introduces its group, like `/docs/elements/ui`. */
  isOverview?: boolean;
}

export interface DocsGroup {
  id: string;
  title: string;
  items: DocsLink[];
}

/**
 * The docs navigation as the sidebar and the phone menu draw it: a few loose
 * links, then one level of groups. Every page is in it once.
 */
export interface DocsTree {
  links: DocsLink[];
  groups: DocsGroup[];
}

function introduces(href: string, section: DocSection) {
  return (
    href !== DOCS_ROOT &&
    section.items.every((item) => item.href === href || item.href.startsWith(`${href}/`))
  );
}

/**
 * `start` also links the page that introduces each section. Here that page
 * moves to the top of its own section, and `start` keeps what is left.
 */
function groupSections(sections: DocSection[], overview: string): DocsGroup[] {
  const start = sections.find((section) => section.id === START);
  const rest = sections.filter((section) => section !== start);
  const openers = start?.items ?? [];

  const groups = rest.map((section) => {
    if (section.items.length < 2) return section;
    const opener = openers.find((item) => introduces(item.href, section));
    if (!opener) return section;
    const pages = section.items.filter((item) => item.href !== opener.href);
    return { ...section, items: [{ ...opener, title: overview, isOverview: true }, ...pages] };
  });

  if (!start) return groups;
  const loose = openers.filter((item) => !groups.some((group) => includesPage(group, item.href)));
  return [{ ...start, items: loose }, ...groups];
}

function includesPage(group: DocsGroup, href: string) {
  return group.items.some((item) => item.href === href);
}

const isLoose = (group: DocsGroup) => group.id === START || group.items.length < 2;

/** A section with a single page is a link named after the section. */
function looseLinks(group: DocsGroup): DocsLink[] {
  if (group.id === START) return group.items;
  return group.items.map((item) => ({ ...item, title: group.title }));
}

export function buildDocsTree(sections: DocSection[], overview: string): DocsTree {
  const all = groupSections(sections, overview);
  return {
    links: all.filter(isLoose).flatMap(looseLinks),
    groups: all.filter((group) => !isLoose(group)),
  };
}

/** Every page once, in reading order, for the previous and next links. */
export function getReadingOrder(sections: DocSection[]): DocItem[] {
  return groupSections(sections, '').flatMap((group) =>
    isLoose(group)
      ? looseLinks(group)
      : group.items.map((item) => (item.isOverview ? { ...item, title: group.title } : item)),
  );
}

/** The group a path belongs to, or nothing for a loose link. */
export function findGroup(tree: DocsTree, pathname: string): DocsGroup | undefined {
  return (
    tree.groups.find((group) => includesPage(group, pathname)) ??
    tree.groups.find((group) =>
      group.items.some((item) => !item.isOverview && pathname.startsWith(`${item.href}/`)),
    )
  );
}

/**
 * The tree as a flat list to search. The page that introduces a group goes by
 * the name of the group, since "Overview" alone would not say of what.
 */
export function flattenDocsTree({ links, groups }: DocsTree): SearchResultItem[] {
  return [
    ...links.map(({ title, href, badge }) => ({ title, href, badge, category: '' })),
    ...groups.flatMap((group) =>
      group.items.map(({ title, href, badge, isOverview }) => ({
        title: isOverview ? group.title : title,
        category: isOverview ? title : group.title,
        href,
        badge,
      })),
    ),
  ];
}
