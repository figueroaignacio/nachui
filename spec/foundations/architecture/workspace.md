---
title: Workspace
description: ARCH-01 · The apps and packages of the monorepo, what each holds and its name
owner: figueroaignacio
version: "1.0"
updated: "2026-12-18"
---

# ARCH-01 · Workspace

NachUI is one pnpm and Turborepo monorepo, as OpenPEDD sets every product
([`ARCH-03`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/workspace.md#tooling)).
Each package is `@nachui/<folder>`; the two published on npm keep their names
([ADR-01](../../decisions/ADR-01-package-names.md)).

| Path | Name | Holds | On npm |
|---|---|---|---|
| `apps/web` | `@nachui/web` | The docs site, its landing and the catalog pages, in `en` and `es` | — |
| `apps/api` | `@nachui/api` | The NestJS API: registry, themes, chat, RAG, MCP over HTTP, and Studio's auth and GitHub | — |
| `apps/studio` | `@nachui/studio` | NachUI Studio, where an agent builds screens with the catalog | — |
| `apps/storybook` | `@nachui/storybook` | A story for every demo, example, brick and icon, generated | — |
| `packages/ui` | `@nachui/ui` | The catalog: components, layout, AI elements, hybrids, icons, demos and tokens | — |
| `packages/ai` | `@nachui/ai` | The agent, its tools and prompts, and the RAG ingest | — |
| `packages/db` | `@nachui/db` | The Drizzle schema, its migrations and `schema.sql` | — |
| `packages/brand` | `@nachui/brand` | The Lift logo, icons and share images, with the tools that make them | — |
| `packages/registry-client` | `@nachui/registry-client` | The registry API client, bundled into the CLI and the MCP server | — |
| `packages/cli` | `nachui` | The CLI that adds components to a project | yes |
| `packages/mcp` | `nachui-mcp` | The MCP server over the registry, the docs and the themes | yes |
| `packages/eslint-config` | `@nachui/eslint-config` | The lint every package extends | — |
| `packages/typescript-config` | `@nachui/typescript-config` | The tsconfig every package extends | — |

## Decisions

| Decision | Discarded | Status | Date |
|---|---|---|---|
| Packages named `@nachui/<folder>`, the published two as they are ([ADR-01](../../decisions/ADR-01-package-names.md)) | Renaming the published ones; keeping `@repo/*` | accepted | 2026-12-18 |
