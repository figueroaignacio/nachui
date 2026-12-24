export type DocBadge = 'new' | 'updated';

export interface DocItem {
  title: string;
  href: string;
  description?: string;
  target?: string;
  badge?: DocBadge;
  since?: string;
}

export interface DocSection {
  id: string;
  title: string;
  items: DocItem[];
}

export type Navigation = DocItem;

export interface SearchResultItem {
  title: string;
  href: string;
  category: string;
  badge?: DocBadge;
}

export interface ChatSourcePage {
  title: string;
  slug: string;
}

export interface ChatStep {
  id: string;
  tool: 'searchKnowledgeBase' | 'getComponentCode';
  status: 'active' | 'complete' | 'error';
  detail?: string;
  pages?: ChatSourcePage[];
}

export interface Message {
  id?: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  quote?: string;
  timestamp?: string | number;
  steps?: ChatStep[];
  sources?: ChatSourcePage[];
  thoughtSeconds?: number;
}
