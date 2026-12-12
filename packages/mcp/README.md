# nachui-mcp

[English] | [Español](./README.es.md)

The NachUI MCP server. It gives your coding agent the component registry, the docs and the themes as read-only tools, so it reads the real source of a component before it writes anything instead of guessing what one looks like.

## Setup

Add it to your MCP client. For Claude Code, Cursor and most others, that is an entry in `mcp.json`:

```json
{
  "mcpServers": {
    "nachui": {
      "command": "npx",
      "args": ["-y", "nachui-mcp"]
    }
  }
}
```

With Claude Code you can also run `claude mcp add nachui -- npx -y nachui-mcp`.

If your client takes a URL instead of a command, the NachUI API serves the same tools over Streamable HTTP at `https://api-nach-ui.vercel.app/api/v1/mcp`.

## Tools

| Tool              | What it returns                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------ |
| `list_components` | Every component, grouped by family, with the npm packages it needs.                        |
| `get_component`   | The source of a component plus every registry file it imports, each with its install path. |
| `search_docs`     | The docs sections that best match a query, in English or Spanish.                          |
| `get_doc`         | A full docs page as markdown, or one section of it.                                        |
| `list_docs`       | Every docs page with its slug and description.                                             |
| `get_theme`       | The theme stylesheet with the design tokens, the `cn` helper and a starting `nachui.json`. |

It also exposes every docs page as a resource (`nachui://docs/{locale}/{slug}`), every component as one (`nachui://components/{family}/{name}`), and two prompts: `build-with-nachui` and `add-component`.

## Configuration

| Variable          | Default                                 | What it points at |
| ----------------- | --------------------------------------- | ----------------- |
| `NACHUI_API_URL`  | `https://api-nach-ui.vercel.app/api/v1` | The registry API. |
| `NACHUI_SITE_URL` | `https://nachui.tech`                   | The docs site.    |

Set them to run against a local checkout: `NACHUI_API_URL=http://localhost:3001/api/v1 NACHUI_SITE_URL=http://localhost:3000`.

## Development

```bash
pnpm --filter nachui-mcp test      # unit tests, including a full client and server in memory
pnpm --filter nachui-mcp build     # dist/cli.js (the bin) and dist/index.{js,cjs} (the library)
pnpm --filter nachui-mcp inspect   # build and open the MCP Inspector against it
```

The server is a factory, `createNachuiServer(sources, { siteUrl })`. The published bin wires it to HTTP sources; the NachUI API wires it to its own database for the remote endpoint. Logs go to stderr, because stdout carries the protocol.
