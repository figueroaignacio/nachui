---
title: ADR-01 · Workspace packages are @nachui/<folder>; the two on npm keep their names
description: How each package of the monorepo is named, and why the CLI and the MCP server are the exception
owner: figueroaignacio
version: "1.0"
updated: "2026-12-18"
---

# ADR-01 · Workspace packages are `@nachui/<folder>`; the two on npm keep their names

**Status:** accepted · **Date:** 2026-12-18 · **Answers:** OpenPEDD's monorepo rule, a package named `@<project>/<folder>` ([`ARCH-03`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/architecture/workspace.md#tooling))

| Option | Cost | Risk | Meets |
|---|---|---|---|
| Every package `@nachui/<folder>`, the published ones too | Renaming `nachui` and `nachui-mcp` on npm, and every install command in the docs | Breaks `npx nachui` and every MCP client config already written | The rule, with no exception |
| The private ones `@nachui/<folder>`, `nachui` and `nachui-mcp` as they are | One rename inside the repo | None outside it | The rule, with two named exceptions |
| Keep `@repo/*` | Nothing | The spec names packages one way and the code another | Nothing |

**Decision:** the second, listed in [`ARCH-01`](../foundations/architecture/workspace.md#arch-01-workspace). The apps and private packages are `@nachui/web`, `@nachui/api`,
`@nachui/studio`, `@nachui/storybook`, `@nachui/ui`, `@nachui/ai`, `@nachui/db`, `@nachui/brand`,
`@nachui/registry-client`, `@nachui/eslint-config` and `@nachui/typescript-config`. `packages/cli` is
published as `nachui` and `packages/mcp` as `nachui-mcp`.

**Consequences:** a filter names the scope (`pnpm --filter @nachui/web dev`). A person types
`npx nachui add button` as before. A build command set outside the repo, in a host's dashboard, that
filters by the old names has to be changed by hand.
