# NachUI

[English] | [Español](./README.es.md)

React components you copy into your project and own. No package to install, no wrapper to fight, just source files you can read and change.

The catalog has four parts:

- **UI elements**: buttons, inputs, dialogs, menus, tabs, frames and the rest of the basics.
- **AI elements**: pieces for chat and agent interfaces (prompt input, reasoning, tool calls, sources, context window). They take data through props, so they work with whatever SDK you use.
- **Layout elements**: stack, grid, split, section.
- **Icons**: one self-contained file per icon, so you only copy the ones you use.

Everything is plain React 19 and Tailwind CSS v4, animated with [Motion](https://motion.dev). It works in Next.js, Vite, TanStack Start or React Router.

The docs are also written for the agent sitting next to you in the editor. Every page is published as markdown too, so Claude Code, Cursor or anything else can read the real API instead of guessing it.

Live site: **[nachui.tech](https://nachui.tech)**

Storybook, with every element as a story: **[ignaciofigueroa.me/nachui](https://ignaciofigueroa.me/nachui/)**

## Using the components

The quickest path is the CLI. Run `init` once, then add what you need:

```bash
npx nachui init
npx nachui add button
```

`init` writes the theme tokens, the `cn` helper and `nachui.json`. `add` copies the component's source, with the shared files it imports, into your project. The [CLI docs](https://nachui.tech/en/docs/concepts/cli) list every command.

You can also copy by hand: follow the [installation guide](https://nachui.tech/en/docs/installation) once, then take each component's source from its docs page.

Each file only depends on `clsx`, `tailwind-merge` and, for some components, `motion`, `class-variance-authority` or `zod`.

## Docs for AI agents

| URL                                                   | What you get                                                  |
| :---------------------------------------------------- | :------------------------------------------------------------ |
| [`/llms.txt`](https://nachui.tech/llms.txt)           | Index of every published page, linking to its markdown.       |
| `/{locale}/docs/**.md`                                | Add `.md` to any docs URL and you get the raw page.           |
| [`/api/docs`](https://nachui.tech/api/docs)           | The whole catalog as JSON, if you want to index it.           |
| [Skills](https://nachui.tech/en/docs/concepts/skills) | Installable instructions that teach an agent the conventions. |

The [llms.txt guide](https://nachui.tech/en/docs/concepts/llms-txt) shows how to set it up in each tool.

## Repo map

pnpm + Turborepo monorepo.

| Path                         | Filter                      | What it is                                                                     |
| :--------------------------- | :-------------------------- | :----------------------------------------------------------------------------- |
| `apps/web`                   | `@nachui/web`               | The docs site. Next.js 16, next-intl (`en`/`es`), MDX via content-collections. |
| `apps/api`                   | `@nachui/api`               | NestJS server (port 3001). Serves the registry, themes and the chat assistant. |
| `packages/ui`                | `@nachui/ui`                | The components themselves, plus demos, icons and their tests.                  |
| `packages/ai`                | `@nachui/ai`                | The docs assistant: Vercel AI SDK + Gemini, prompts and the RAG ingest script. |
| `packages/db`                | `@nachui/db`                | Drizzle ORM + Postgres schema and migrations.                                  |
| `packages/cli`               | `nachui`                    | The published `nachui` CLI.                                                    |
| `packages/eslint-config`     | `@nachui/eslint-config`     | Shared ESLint config.                                                          |
| `packages/typescript-config` | `@nachui/typescript-config` | Shared strict tsconfig presets.                                                |
| `scripts`                    |                             | `build-registry.ts`, which writes the registry file the API serves.            |

## Local development

You need Node >= 22.22.1 and pnpm 11.

```bash
pnpm install
pnpm --filter @nachui/web dev    # just the docs site, enough for component work
pnpm dev                 # everything, including the API
```

Use `pnpm --filter <name>` to run anything in one workspace.

### Environment variables

Working on components and docs pages doesn't need any of these. They are for the chat assistant, the database and the registry. Each workspace that needs one has a `.env.example` next to where the `.env` goes; copy it and fill it in.

| File               | Used by                                           | Variables                                                                        |
| :----------------- | :------------------------------------------------ | :------------------------------------------------------------------------------- |
| `apps/web/.env`    | docs site                                         | `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL` (both optional)                     |
| `apps/api/.env`    | API, refuses to boot if a required one is missing | `POSTGRES_URL`, `GOOGLE_GENERATIVE_AI_API_KEY`, `FRONTEND_URLS`, optional `PORT` |
| `packages/db/.env` | drizzle-kit, migrations, ingest                   | `POSTGRES_URL`                                                                   |
| `packages/ai/.env` | the RAG ingest                                    | `GOOGLE_GENERATIVE_AI_API_KEY`, `FRONTEND_URL` (the running docs site)           |

The CLI needs nothing at build time. To point it at another API, set `NACHUI_API_URL` when you run it.

### The registry

`packages/ui/scripts/generate-registry.mjs` scans the component, demo, brick and icon folders and writes the registry files the docs import. After adding or renaming one of those, run `pnpm --filter @nachui/ui generate:registry`; the web build fails if the generated files are stale.

## Tests and checks

```bash
pnpm test                              # all workspaces
pnpm lint                              # ESLint, --max-warnings 0
pnpm check-types                       # tsc in every workspace
pnpm checks                            # registry, comments, navigation, locales and demos
pnpm --filter <name> test              # tests for one workspace
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). For security issues, see [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE). Made por amor al arte by [Ignacio Figueroa](https://github.com/figueroaignacio).
