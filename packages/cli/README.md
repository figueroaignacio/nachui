# NachUI CLI

[English] | [Español](./README.es.md)

Adds NachUI components to your project as source files. It sets up the theme tokens, copies each component with the shared files it imports, and keeps them up to date. The code lives in your repository, so you can read it and change it.

Built with [Commander](https://github.com/tj/commander.js), [@clack/prompts](https://github.com/natemoo-re/clack), [Kleur](https://github.com/lukeed/kleur) and [Zod](https://zod.dev/).

## Usage

You can run the CLI directly via `npx` (or your package manager of choice) without installing it globally.

```bash
# Set up the theme tokens, nachui.json and lib/cn.ts
npx nachui init

# Add components with the shared files they import
npx nachui add button hybrids/confirm

# List every component you can add
npx nachui list

# Replace an installed component with its latest version
npx nachui update button

# Delete an installed component's file
npx nachui remove button
```

`add` saves each file to `<baseDir>/<folder>/<name>`, mirroring the NachUI source (`components/`, `layout/`, `ai/`, `hybrids/`, `icons/`, `lib/`), so relative imports such as `../lib/cn` resolve. `baseDir` lives in `nachui.json` and defaults to `src`.

Flags: `add --overwrite` replaces files that differ from the registry version. `--yes` skips the questions on every command and keeps the files you changed, with one exception: `update --yes` replaces the component you named. `init --yes` uses the default theme (or the one in `--theme`), adds the tokens after your styles and installs the npm packages.

Set `NACHUI_API_URL` to point the CLI at a local or self-hosted registry, for example `http://localhost:3001/api/v1`.

## Development

```bash
pnpm --filter nachui test         # vitest
pnpm --filter nachui check-types
pnpm --filter nachui lint
pnpm --filter nachui build
```

## Architecture

- `src/commands`: one file per command (`init`, `add`, `list`, `update`, `remove`).
- `src/lib`: `nachui.json` parsing, where each file goes, prompts, errors and package manager handling. The registry client lives in `@nachui/registry-client`.
- `src/index.ts`: the entry point, which parses arguments with `commander`.
