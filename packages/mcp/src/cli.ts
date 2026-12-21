import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { apiUrl } from '@nachui/registry-client';

import { createHttpSources, siteUrl } from './http-sources';
import { createNachuiServer, SERVER_VERSION } from './server';

const HELP = `nachui-mcp ${SERVER_VERSION}

MCP server for NachUI over stdio. Add this command to your MCP client:

  npx -y nachui-mcp

Options:
  -v, --version    Show the version
  -h, --help       Show help

Environment:
  NACHUI_API_URL   Registry API (default https://api-nach-ui.vercel.app/api/v1)
  NACHUI_SITE_URL  Docs site (default https://nachui.tech)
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
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(
    `nachui-mcp couldn't start: ${message}\nRun npx -y nachui-mcp --help to see the settings it reads.\n`,
  );
  process.exit(1);
});
