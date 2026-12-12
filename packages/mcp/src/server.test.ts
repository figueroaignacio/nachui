import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterEach, describe, expect, it } from 'vitest';

import { createNachuiServer, SERVER_VERSION } from './server';
import type { ComponentLookup, DocPage, NachuiSources, RegistryItem } from './sources';

const items: RegistryItem[] = [
  {
    name: 'button',
    slug: 'ui/button',
    type: 'ui',
    code: "import { cn } from '../lib/cn';\nexport function Button() {}\n",
    dependencies: ['class-variance-authority'],
    registryDependencies: ['lib/cn'],
  },
  {
    name: 'cn',
    slug: 'lib/cn',
    type: 'lib',
    code: 'export function cn() {}\n',
    dependencies: ['clsx', 'tailwind-merge'],
    registryDependencies: [],
  },
  {
    name: 'dialog',
    slug: 'ui/dialog',
    type: 'ui',
    code: 'const md = "```";\n',
    dependencies: [],
    registryDependencies: [],
  },
  {
    name: 'dialog',
    slug: 'ai/dialog',
    type: 'ai',
    code: '',
    dependencies: [],
    registryDependencies: [],
  },
  {
    name: 'search',
    slug: 'icons/search',
    type: 'icons',
    code: '',
    dependencies: [],
    registryDependencies: [],
  },
];

const docs: DocPage[] = [
  { slug: '', locale: 'en', title: 'Introduction', description: 'Start here.', raw: 'Welcome.' },
  {
    slug: 'elements/ui/button',
    locale: 'en',
    title: 'Button',
    description: 'Triggers an action.',
    raw: 'Intro.\n\n## Props\n| Prop | Type |\n\n## Accessibility\nUses a native button.',
  },
  {
    slug: 'concepts/theming',
    locale: 'en',
    title: 'Theming',
    description: 'Tokens as CSS variables.',
    raw: '## Dark mode\nToggle the dark class on the root.',
  },
  {
    slug: 'concepts/theming',
    locale: 'es',
    title: 'Temas',
    description: '',
    raw: '## Modo oscuro\nClase dark.',
  },
];

const sources: NachuiSources = {
  listComponents: async () => items.map(({ code: _code, ...entry }) => entry),
  getComponent: async (slug): Promise<ComponentLookup> => {
    const value = slug.toLowerCase();
    if (!/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(value)) return { status: 'invalid' };
    const matches = items.filter((item) => item.slug === value || item.slug.endsWith(`/${value}`));
    if (matches.length > 1) return { status: 'ambiguous', candidates: matches.map((m) => m.slug) };
    const [component] = matches;
    return component ? { status: 'found', component } : { status: 'not-found' };
  },
  listDocs: async () => docs,
  listThemes: async () => ['default', 'ocean'],
  getTheme: async () => ({
    css: ':root { --background: white; }',
    utils: 'export function cn() {}',
    config: { baseDir: 'src' },
  }),
};

let client: Client | undefined;

function textOf(content: object | undefined): string {
  return content && 'text' in content && typeof content.text === 'string' ? content.text : '';
}

async function connect() {
  const server = createNachuiServer(sources, { siteUrl: 'https://nachui.tech' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'test', version: '1.0.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return client;
}

async function call(name: string, args: Record<string, unknown> = {}) {
  const c = client ?? (await connect());
  const result = await c.callTool({ name, arguments: args });
  const content = result.content as Array<{ type: string; text: string }>;
  return { text: content.map((part) => part.text).join('\n'), isError: result.isError === true };
}

afterEach(async () => {
  await client?.close();
  client = undefined;
});

describe('server', () => {
  it('introduces itself with instructions and read-only tools', async () => {
    const c = await connect();
    expect(c.getServerVersion()).toMatchObject({ name: 'nachui', version: SERVER_VERSION });
    expect(c.getInstructions()).toContain('list_components');

    const { tools } = await c.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      'get_component',
      'get_doc',
      'get_theme',
      'list_components',
      'list_docs',
      'search_docs',
    ]);
    expect(tools.every((tool) => tool.annotations?.readOnlyHint === true)).toBe(true);
  });
});

describe('list_components', () => {
  it('groups by family and hides shared helpers', async () => {
    const { text } = await call('list_components');
    expect(text).toContain('4 components.');
    expect(text).toContain('## ui (2)\n- ui/button (npm: class-variance-authority)\n- ui/dialog');
    expect(text).toContain('## icons (1)\nsearch');
    expect(text).not.toContain('lib/cn');
  });

  it('filters by family and query', async () => {
    expect((await call('list_components', { family: 'lib' })).text).toContain('- lib/cn');
    const { text } = await call('list_components', { query: 'dia' });
    expect(text).toContain('ai/dialog');
    expect(text).not.toContain('ui/button');
  });
});

describe('get_component', () => {
  it('returns the file, its registry dependencies, paths and npm packages', async () => {
    const { text, isError } = await call('get_component', { name: 'button' });
    expect(isError).toBe(false);
    expect(text).toContain('# ui/button');
    expect(text).toContain('2 files: ui/button and the 1 file it imports.');
    expect(text).toContain('npm packages: class-variance-authority, clsx, tailwind-merge');
    expect(text).toContain('npx nachui add ui/button');
    expect(text).toContain('get_doc("elements/ui/button")');
    expect(text).toContain('## src/components/button.tsx\n`ui/button`\n\n```tsx');
    expect(text).toContain('## src/lib/cn.ts\n`lib/cn`\n\n```ts\nexport function cn() {}\n```');
  });

  it('honours baseDir and includeDependencies', async () => {
    const { text } = await call('get_component', {
      name: 'ui/button',
      baseDir: 'app',
      includeDependencies: false,
    });
    expect(text).toContain('## app/components/button.tsx');
    expect(text).not.toContain('lib/cn.ts');
  });

  it('fences code that contains backticks', async () => {
    const { text } = await call('get_component', { name: 'ui/dialog' });
    expect(text).toContain('````tsx\nconst md = "```";\n````');
  });

  it('explains ambiguity, typos and invalid names', async () => {
    const ambiguous = await call('get_component', { name: 'dialog' });
    expect(ambiguous.isError).toBe(true);
    expect(ambiguous.text).toContain('ui/dialog, ai/dialog');
    expect(ambiguous.text).toContain('Ask again with the full name, like `ui/dialog`.');

    const typo = await call('get_component', { name: 'buton' });
    expect(typo.isError).toBe(true);
    expect(typo.text).toContain('Did you mean: ui/button?');

    expect((await call('get_component', { name: '../x' })).text).toContain(
      "can't be a component name",
    );
  });
});

describe('docs tools', () => {
  it('searches with links to the section', async () => {
    const { text } = await call('search_docs', { query: 'dark mode' });
    expect(text).toContain('1 result for "dark mode" in the English docs.');
    expect(text).toContain('1. Theming > Dark mode');
    expect(text).toContain('get_doc("concepts/theming", section: "Dark mode")');
    expect(text).toContain('https://nachui.tech/en/docs/concepts/theming#dark-mode');
  });

  it('searches the Spanish docs', async () => {
    const { text } = await call('search_docs', { query: 'modo oscuro', locale: 'es' });
    expect(text).toContain('Temas > Modo oscuro');
  });

  it('says when nothing matches', async () => {
    expect((await call('search_docs', { query: 'kubernetes' })).text).toContain(
      'Nothing in the English docs',
    );
  });

  it('reads a whole page or one section', async () => {
    const page = await call('get_doc', { slug: 'button' });
    expect(page.text).toContain('# Button\n\n> Triggers an action.');
    expect(page.text).toContain('Source: https://nachui.tech/en/docs/elements/ui/button');

    const section = await call('get_doc', { slug: 'elements/ui/button', section: 'accessibility' });
    expect(section.text).toContain('## Accessibility\nUses a native button.');
    expect(section.text).not.toContain('| Prop |');

    const home = await call('get_doc', { slug: 'index' });
    expect(home.text).toContain('# Introduction');
  });

  it('points to close pages and sections when a lookup misses', async () => {
    const missing = await call('get_doc', { slug: 'concepts/dark' });
    expect(missing.isError).toBe(true);
    expect(missing.text).toContain('Close matches: concepts/theming');

    const section = await call('get_doc', { slug: 'button', section: 'Examples' });
    expect(section.isError).toBe(true);
    expect(section.text).toContain('## Props\n## Accessibility');
  });

  it('lists pages grouped by section', async () => {
    const { text } = await call('list_docs');
    expect(text).toContain('3 pages in the English docs.');
    expect(text).toContain('## getting started\n- index: Introduction. Start here.');
    expect(text).toContain('## elements/ui\n- elements/ui/button: Button. Triggers an action.');

    const filtered = await call('list_docs', { prefix: 'concepts' });
    expect(filtered.text).toContain('1 page in the English docs.');
  });
});

describe('get_theme', () => {
  it('returns the stylesheet, cn and config', async () => {
    const { text } = await call('get_theme');
    expect(text).toContain('Available themes: default, ocean');
    expect(text).toContain('```css\n:root { --background: white; }\n```');
    expect(text).toContain('"baseDir": "src"');
  });

  it('lists themes when the name is unknown', async () => {
    const { text, isError } = await call('get_theme', { name: 'neon' });
    expect(isError).toBe(true);
    expect(text).toContain('Available: default, ocean');
  });
});

describe('resources and prompts', () => {
  it('lists and reads docs and components', async () => {
    const c = await connect();
    const { resources } = await c.listResources();
    const uris = resources.map((resource) => resource.uri);
    expect(uris).toContain('nachui://docs/en/index');
    expect(uris).toContain('nachui://docs/en/elements/ui/button');
    expect(uris).toContain('nachui://components/ui/button');
    expect(uris).not.toContain('nachui://components/lib/cn');

    const doc = await c.readResource({ uri: 'nachui://docs/es/concepts/theming' });
    expect(doc.contents[0]).toMatchObject({ mimeType: 'text/markdown' });
    expect(textOf(doc.contents[0])).toContain('# Temas');

    const component = await c.readResource({ uri: 'nachui://components/lib/cn' });
    expect(textOf(component.contents[0])).toBe('export function cn() {}\n');
  });

  it('offers the build and add prompts', async () => {
    const c = await connect();
    const { prompts } = await c.listPrompts();
    expect(prompts.map((prompt) => prompt.name).sort()).toEqual([
      'add-component',
      'build-with-nachui',
    ]);

    const prompt = await c.getPrompt({
      name: 'build-with-nachui',
      arguments: { task: 'a login form' },
    });
    const message = prompt.messages[0]?.content;
    expect(message?.type === 'text' ? message.text : '').toContain(
      'Build this with NachUI: a login form',
    );
  });
});
