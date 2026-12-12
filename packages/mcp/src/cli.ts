import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { apiUrl } from '@repo/registry-client';

import { createHttpSources, siteUrl } from './http-sources';
import { createNachuiServer, SERVER_VERSION } from './server';

const HELP = `nachui-mcp ${SERVER_VERSION}

MCP server for NachUI over stdio. Point your MCP client at:

  npx -y nachui-mcp

Environment:
  NACHUI_API_URL   registry API (default https://api-nach-ui.vercel.app/api/v1)
  NACHUI_SITE_URL  docs site (default https://nachui.tech)
`;

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    process.stderr.write(HELP);
    return;
  }
  if (args.includes('--version') || args.includes('-v')) {
    process.stderr.write(`${SERVER_VERSION}\n`);
    return;
  }

  const site = siteUrl();
  apiUrl();

  const server = createNachuiServer(createHttpSources({ siteUrl: site }), { siteUrl: site });
  const transport = new StdioServerTransport();

  const shutdown = () => {
    void server.close().finally(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  await server.connect(transport);
}

main().catch((error: unknown) => {
  process.stderr.write(`nachui-mcp: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
