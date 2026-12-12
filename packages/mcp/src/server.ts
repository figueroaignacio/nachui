import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';

import {
  collectNpmDependencies,
  installPath,
  resolveTree,
  type RegistryItem,
} from '@repo/registry-client';

import { version } from '../package.json';
import {
  componentDocSlug,
  displaySlug,
  docMarkdown,
  docUrl,
  extractSection,
  findDoc,
  normalizeDocSlug,
  sectionHeadings,
} from './docs';
import {
  FAMILIES,
  familyOf,
  fenced,
  isSupportFamily,
  qualifiedSlug,
  suggestComponents,
} from './format';
import { indexFor } from './search';
import { DOC_LOCALES, type DocPage, type NachuiSources } from './sources';

export const SERVER_NAME = 'nachui';
export const SERVER_VERSION: string = version;

export type NachuiServerOptions = {
  /** Origin used for the links in tool results, `https://nachui.tech` by default. */
  siteUrl: string;
};

export const INSTRUCTIONS = `NachUI is a React design system you copy into the project as plain source files, not an npm package.

Before writing UI with NachUI:
1. list_components to see what exists. Do not invent components or props the registry does not have.
2. search_docs or get_doc to learn how a component or pattern is meant to be used (props, accessibility, examples).
3. get_component to read the real file. It returns the component, every file it imports and the npm packages they need, each with the path it goes to.

Files mirror the catalog under the project's base dir (src/components, src/ai, src/lib and so on), so their relative imports resolve unchanged. \`npx nachui add <name>\` does the same from a terminal. get_theme returns the theme stylesheet with the design tokens.`;

const LANGUAGES: Record<(typeof DOC_LOCALES)[number], string> = {
  en: 'English',
  es: 'Spanish',
};

function plural(count: number, one: string, other: string): string {
  return `${count} ${count === 1 ? one : other}`;
}

const READ_ONLY = { readOnlyHint: true, idempotentHint: true, openWorldHint: false } as const;

const localeSchema = z
  .enum(DOC_LOCALES)
  .default('en')
  .describe('Docs language: `en` (default) or `es`.');

function text(value: string): CallToolResult {
  return { content: [{ type: 'text', text: value }] };
}

function failure(value: string): CallToolResult {
  return { content: [{ type: 'text', text: value }], isError: true };
}

async function guarded(run: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await run();
  } catch (error) {
    return failure(error instanceof Error ? error.message : String(error));
  }
}

function languageOf(item: RegistryItem): string {
  return isSupportFamily(familyOf(item)) ? 'ts' : 'tsx';
}

function pathOf(item: RegistryItem, baseDir: string): string {
  try {
    return installPath(item, baseDir);
  } catch {
    return `${baseDir}/${qualifiedSlug(item)}.tsx`;
  }
}

/** `concepts/mcp` groups under `concepts`, `elements/ui/button` under `elements/ui`. */
function groupOf(slug: string): string {
  const parts = slug.split('/');
  if (parts.length < 2) return 'getting started';
  return parts.slice(0, Math.min(2, parts.length - 1)).join('/');
}

function docLine(doc: DocPage): string {
  return `- ${displaySlug(doc.slug)}: ${doc.title}${doc.description ? `. ${doc.description}` : ''}`;
}

export function createNachuiServer(
  sources: NachuiSources,
  options: NachuiServerOptions,
): McpServer {
  const server = new McpServer(
    { name: SERVER_NAME, title: 'NachUI', version: SERVER_VERSION },
    { instructions: INSTRUCTIONS },
  );

  async function lookupDoc(slug: string, locale: (typeof DOC_LOCALES)[number]) {
    const docs = await sources.listDocs();
    return { docs, result: findDoc(docs, slug, locale) };
  }

  async function notFoundComponent(name: string): Promise<CallToolResult> {
    const entries = await sources.listComponents().catch(() => []);
    const suggestions = suggestComponents(name, entries);
    return failure(
      `The registry has no component "${name}".` +
        (suggestions.length > 0
          ? ` Did you mean: ${suggestions.join(', ')}? Call get_component with one of them, or list_components to see every component.`
          : ' Call list_components to see every component.'),
    );
  }

  server.registerTool(
    'list_components',
    {
      title: 'List NachUI components',
      description:
        'Every component in the NachUI registry, grouped like the catalog (ui, layout, ai, hybrids, icons), with the npm packages each one needs. Call it before using a component so you only use ones that exist.',
      inputSchema: {
        family: z
          .enum(FAMILIES)
          .optional()
          .describe(
            'Only this family. `lib` and `hooks` are shared files, listed only on request.',
          ),
        query: z
          .string()
          .max(100)
          .optional()
          .describe('Only names containing this text, for example `menu`.'),
      },
      annotations: { title: 'List NachUI components', ...READ_ONLY },
    },
    ({ family, query }) =>
      guarded(async () => {
        const needle = query?.trim().toLowerCase();
        const entries = (await sources.listComponents())
          .map((entry) => ({ ...entry, slug: qualifiedSlug(entry), family: familyOf(entry) }))
          .filter((entry) => (family ? entry.family === family : !isSupportFamily(entry.family)))
          .filter((entry) => !needle || entry.slug.includes(needle))
          .sort((a, b) => a.slug.localeCompare(b.slug));

        if (entries.length === 0) {
          return text(
            needle
              ? `No component matches "${query}". Try search_docs, or list_components without a query.`
              : 'The NachUI registry has no components right now. Try again in a few minutes.',
          );
        }

        const groups = new Map<string, typeof entries>();
        for (const entry of entries) {
          groups.set(entry.family, [...(groups.get(entry.family) ?? []), entry]);
        }

        const blocks = [...groups].map(([name, items]) => {
          if (name === 'icons') {
            return `## icons (${items.length})\n${items.map((item) => item.slug.split('/')[1]).join(', ')}`;
          }
          const lines = items.map((item) =>
            item.dependencies.length > 0
              ? `- ${item.slug} (npm: ${item.dependencies.join(', ')})`
              : `- ${item.slug}`,
          );
          return `## ${name} (${items.length})\n${lines.join('\n')}`;
        });

        const footer = family
          ? ''
          : '\n\nShared files (lib/*, hooks/*) come with get_component automatically.';

        return text(
          `${plural(entries.length, 'component', 'components')}. Read one with get_component, or add it to a project with \`npx nachui add <name>\`.\n\n${blocks.join('\n\n')}${footer}`,
        );
      }),
  );

  server.registerTool(
    'get_component',
    {
      title: 'Get a NachUI component',
      description:
        'The real source of a NachUI component, the same file the CLI adds, plus every file it imports (shared files like lib/cn, icons, other components) and the npm packages they need. Each file comes with the project path it belongs at, so relative imports resolve as is.',
      inputSchema: {
        name: z
          .string()
          .min(1)
          .max(100)
          .describe(
            'Full name (`ui/button`, `ai/prompt-input`), or the name alone (`button`) when it is unique.',
          ),
        includeDependencies: z
          .boolean()
          .default(true)
          .describe('Also return the files it imports. Default true.'),
        baseDir: z
          .string()
          .max(100)
          .default('src')
          .describe('The project folder files go under, `baseDir` in nachui.json. Default `src`.'),
      },
      annotations: { title: 'Get a NachUI component', ...READ_ONLY },
    },
    ({ name, includeDependencies, baseDir }) =>
      guarded(async () => {
        const lookup = await sources.getComponent(name);

        if (lookup.status === 'invalid') {
          return failure(
            `"${name}" can't be a component name. Use lowercase letters, numbers and dashes, like \`button\` or \`ui/button\`.`,
          );
        }
        if (lookup.status === 'ambiguous') {
          return failure(
            `"${name}" matches more than one component: ${lookup.candidates.join(', ')}. Ask again with the full name, like \`${lookup.candidates[0] ?? `ui/${name}`}\`.`,
          );
        }
        if (lookup.status === 'not-found') return notFoundComponent(name);

        const root = lookup.component;
        const items = includeDependencies
          ? await resolveTree([qualifiedSlug(root)], async (slug) => {
              if (slug === qualifiedSlug(root) || slug === root.slug) return root;
              const found = await sources.getComponent(slug);
              if (found.status !== 'found') {
                throw new Error(
                  `${qualifiedSlug(root)} imports "${slug}", but the registry can't serve that file right now. Try again in a moment, or call get_component with includeDependencies: false.`,
                );
              }
              return found.component;
            })
          : [root];

        const slug = qualifiedSlug(root);
        const npm = collectNpmDependencies(items);
        const docSlug = componentDocSlug(slug);
        const docs = docSlug ? await sources.listDocs().catch(() => []) : [];
        const hasDoc = docs.some((doc) => doc.slug === docSlug);

        const header = [
          `# ${slug}`,
          '',
          items.length > 1
            ? `${items.length} files: ${slug} and the ${plural(items.length - 1, 'file', 'files')} it imports. Write each one at the path shown.`
            : `1 file. Write it at the path shown.`,
          npm.length > 0 ? `npm packages: ${npm.join(', ')}` : 'npm packages: none',
          `Terminal equivalent: npx nachui add ${slug}`,
          hasDoc && docSlug
            ? `Docs: get_doc("${docSlug}") for props, examples and accessibility.`
            : '',
        ].filter((line, index) => index < 2 || line !== '');

        const files = items.map(
          (item) =>
            `## ${pathOf(item, baseDir)}\n\`${qualifiedSlug(item)}\`\n\n${fenced(item.code, languageOf(item))}`,
        );

        return text(`${header.join('\n')}\n\n${files.join('\n\n')}`);
      }),
  );

  server.registerTool(
    'search_docs',
    {
      title: 'Search the NachUI docs',
      description:
        'Keyword search across the NachUI documentation, in English or Spanish. Returns the best matching sections with a snippet, the page path for get_doc and the URL. Use it to find how a component, prop, token or pattern is meant to be used.',
      inputSchema: {
        query: z
          .string()
          .min(1)
          .max(200)
          .describe('What to look for, for example `dialog focus trap`.'),
        locale: localeSchema,
        limit: z.number().int().min(1).max(10).default(5).describe('How many results, 1 to 10.'),
      },
      annotations: { title: 'Search the NachUI docs', ...READ_ONLY },
    },
    ({ query, locale, limit }) =>
      guarded(async () => {
        const docs = await sources.listDocs();
        const hits = indexFor(docs).search(query, { locale, limit });

        if (hits.length === 0) {
          return text(
            `Nothing in the ${LANGUAGES[locale]} docs matches "${query}". Try other words, or list_docs to browse every page.`,
          );
        }

        const lines = hits.map((hit, index) => {
          const title = hit.heading ? `${hit.doc.title} > ${hit.heading}` : hit.doc.title;
          const section = hit.heading ? `, section: "${hit.heading}"` : '';
          return [
            `${index + 1}. ${title}`,
            `   get_doc("${displaySlug(hit.doc.slug)}"${section}) · ${docUrl(options.siteUrl, hit.doc, hit.anchor ?? undefined)}`,
            `   ${hit.snippet}`,
          ].join('\n');
        });

        return text(
          `${plural(hits.length, 'result', 'results')} for "${query}" in the ${LANGUAGES[locale]} docs.\n\n${lines.join('\n\n')}`,
        );
      }),
  );

  server.registerTool(
    'get_doc',
    {
      title: 'Read a NachUI docs page',
      description:
        'A full NachUI docs page as markdown: props tables, examples, accessibility and usage notes. Pass `section` to get only one heading. Accepts a page path (`concepts/theming`, `elements/ui/dialog`), a name alone (`dialog`) or a docs URL.',
      inputSchema: {
        slug: z
          .string()
          .min(1)
          .max(300)
          .describe(
            'Page path like `elements/ui/button`, a name alone like `button`, `index`, or a docs URL.',
          ),
        locale: localeSchema,
        section: z
          .string()
          .max(200)
          .optional()
          .describe('Only this section, by heading text (`Props`) or anchor (`#props`).'),
      },
      annotations: { title: 'Read a NachUI docs page', ...READ_ONLY },
    },
    ({ slug, locale, section }) =>
      guarded(async () => {
        const { docs, result } = await lookupDoc(slug, locale);

        if (result.status === 'ambiguous') {
          return failure(
            `"${slug}" matches more than one page: ${result.candidates.join(', ')}. Ask again with one of these.`,
          );
        }
        if (result.status === 'not-found') {
          const hits = indexFor(docs).search(normalizeDocSlug(slug).replace(/\//g, ' '), {
            locale,
            limit: 5,
          });
          const close = [...new Set(hits.map((hit) => displaySlug(hit.doc.slug)))];
          return failure(
            `There is no ${LANGUAGES[locale]} docs page "${slug}".` +
              (close.length > 0
                ? ` Close matches: ${close.join(', ')}. Call get_doc with one of them, or list_docs to browse every page.`
                : ' Call list_docs to browse every page, or search_docs to look for a topic.'),
          );
        }

        const doc = result.doc;
        const url = docUrl(options.siteUrl, doc);

        if (section) {
          const body = extractSection(doc, section);
          if (!body) {
            return failure(
              `"${doc.title}" has no section "${section}". Ask again with one of these, or leave out section to read the whole page:\n${sectionHeadings(doc).join('\n')}`,
            );
          }
          return text(`# ${doc.title}\n\nSource: ${url}\n\n${body}\n`);
        }

        return text(`${docMarkdown(doc)}\nSource: ${url}\n`);
      }),
  );

  server.registerTool(
    'list_docs',
    {
      title: 'List the NachUI docs',
      description:
        'Every published NachUI docs page with its path, title and description: getting started, concepts, elements, foundations and guidelines. Filter by a path prefix such as `concepts` or `elements/ai`.',
      inputSchema: {
        locale: localeSchema,
        prefix: z
          .string()
          .max(100)
          .optional()
          .describe('Only paths starting with this, for example `concepts` or `elements/ui`.'),
      },
      annotations: { title: 'List the NachUI docs', ...READ_ONLY },
    },
    ({ locale, prefix }) =>
      guarded(async () => {
        const wanted = prefix ? normalizeDocSlug(prefix) : '';
        const docs = (await sources.listDocs())
          .filter((doc) => doc.locale === locale)
          .filter((doc) => !wanted || doc.slug === wanted || doc.slug.startsWith(`${wanted}/`))
          .sort((a, b) => a.slug.localeCompare(b.slug));

        if (docs.length === 0) {
          return text(
            prefix
              ? `There are no ${LANGUAGES[locale]} docs pages under "${prefix}". Call list_docs without a prefix to see every page.`
              : `There are no ${LANGUAGES[locale]} docs pages right now. Try again in a moment.`,
          );
        }

        const groups = new Map<string, DocPage[]>();
        for (const doc of docs) {
          const group = groupOf(doc.slug);
          groups.set(group, [...(groups.get(group) ?? []), doc]);
        }

        const blocks = [...groups].map(
          ([group, pages]) => `## ${group}\n${pages.map(docLine).join('\n')}`,
        );
        return text(
          `${plural(docs.length, 'page', 'pages')} in the ${LANGUAGES[locale]} docs. Read one with get_doc.\n\n${blocks.join('\n\n')}`,
        );
      }),
  );

  server.registerTool(
    'get_theme',
    {
      title: 'Get a NachUI theme',
      description:
        'The theme stylesheet with every design token as a CSS variable (light and dark), the `cn` helper every component imports and a starting nachui.json. Use it when setting up NachUI in a project or switching themes.',
      inputSchema: {
        name: z.string().max(50).default('default').describe('Theme name. Default `default`.'),
      },
      annotations: { title: 'Get a NachUI theme', ...READ_ONLY },
    },
    ({ name }) =>
      guarded(async () => {
        const themes = await sources.listThemes();
        if (!themes.includes(name)) {
          return failure(`There is no theme "${name}". Available: ${themes.join(', ')}.`);
        }

        const theme = await sources.getTheme(name);
        return text(
          [
            `# Theme: ${name}`,
            '',
            `Available themes: ${themes.join(', ')}. The CLI does this setup with \`npx nachui init\`.`,
            '',
            '## Stylesheet',
            'Add it to the global CSS file Tailwind v4 reads, after `@import "tailwindcss";`.',
            '',
            fenced(theme.css, 'css'),
            '',
            '## <baseDir>/lib/cn.ts',
            'Every component imports it as `../lib/cn`.',
            '',
            fenced(theme.utils, 'ts'),
            '',
            '## nachui.json',
            '',
            fenced(JSON.stringify(theme.config, null, 2), 'json'),
          ].join('\n'),
        );
      }),
  );

  server.registerResource(
    'docs',
    new ResourceTemplate('nachui://docs/{locale}/{+slug}', {
      list: async () => ({
        resources: (await sources.listDocs()).map((doc) => ({
          uri: `nachui://docs/${doc.locale}/${displaySlug(doc.slug)}`,
          name: `${doc.locale}/${displaySlug(doc.slug)}`,
          title: doc.title,
          description: doc.description || undefined,
          mimeType: 'text/markdown',
        })),
      }),
    }),
    {
      title: 'NachUI docs page',
      description: 'A docs page as markdown, by language and path.',
      mimeType: 'text/markdown',
    },
    async (uri, variables) => {
      const locale = String(variables.locale);
      const slug = String(variables.slug);
      if (!(DOC_LOCALES as readonly string[]).includes(locale)) {
        throw new Error(`There are no docs in "${locale}". Use en or es.`);
      }
      const { result } = await lookupDoc(slug, locale as (typeof DOC_LOCALES)[number]);
      if (result.status !== 'found') {
        throw new Error(
          `There is no docs page at ${uri.href}. List the resources to see every page.`,
        );
      }
      return {
        contents: [{ uri: uri.href, mimeType: 'text/markdown', text: docMarkdown(result.doc) }],
      };
    },
  );

  server.registerResource(
    'components',
    new ResourceTemplate('nachui://components/{family}/{name}', {
      list: async () => ({
        resources: (await sources.listComponents())
          .filter((entry) => !isSupportFamily(familyOf(entry)))
          .map((entry) => {
            const slug = qualifiedSlug(entry);
            return {
              uri: `nachui://components/${slug}`,
              name: slug,
              mimeType: 'text/plain',
            };
          }),
      }),
    }),
    {
      title: 'NachUI component source',
      description: 'The source file of one registry component.',
      mimeType: 'text/plain',
    },
    async (uri, variables) => {
      const lookup = await sources.getComponent(
        `${String(variables.family)}/${String(variables.name)}`,
      );
      if (lookup.status !== 'found') {
        throw new Error(
          `There is no component at ${uri.href}. List the resources to see every component.`,
        );
      }
      return { contents: [{ uri: uri.href, mimeType: 'text/plain', text: lookup.component.code }] };
    },
  );

  server.registerPrompt(
    'build-with-nachui',
    {
      title: 'Build with NachUI',
      description:
        'Build a screen or feature using only NachUI components, read from the registry.',
      argsSchema: {
        task: z
          .string()
          .describe('What to build, for example "a settings page with a profile form".'),
      },
    },
    ({ task }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Build this with NachUI: ${task}

How to work:
1. Call list_components and pick the components that fit. Only use what the registry has.
2. For each one, read its docs with get_doc (props, examples, accessibility) or search_docs for a pattern.
3. Call get_component for each component you use and write the files it returns at the paths it gives, unless they already exist in the project. Install the npm packages it lists with the project's package manager.
4. Then write the feature itself, importing the components relatively from where they were written.

NachUI rules to follow in the code you write:
- Compose existing components before writing new markup; do not restyle them from the outside when a variant or prop exists.
- Merge classes with cn(...) from lib/cn, never by concatenating strings.
- Colors, radius and shadows come from the theme tokens (bg-background, text-muted-foreground, border-border...), never hard-coded values. If the project has no theme yet, call get_theme.
- Use logical Tailwind classes (ms-, pe-, start-, end-) so the UI works right to left.
- Add 'use client' only to files that use hooks, state or browser APIs.`,
          },
        },
      ],
    }),
  );

  server.registerPrompt(
    'add-component',
    {
      title: 'Add a NachUI component',
      description: 'Add one NachUI component and everything it imports to this project.',
      argsSchema: {
        name: z.string().describe('Component name, like "dialog", or full name, like "ui/dialog".'),
      },
    },
    ({ name }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Add the NachUI component "${name}" to this project.

1. Read nachui.json if it exists and use its baseDir (default src).
2. Call get_component with that name and baseDir. Write every file it returns at its path; if a file already exists and differs, show me the difference and ask before replacing it.
3. Install the npm packages it lists with the package manager this project uses.
4. Call get_doc for the component and show me a short usage example that fits this project.`,
          },
        },
      ],
    }),
  );

  return server;
}
