import { All, Controller, HttpCode, Post, Req, Res } from '@nestjs/common';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { Request, Response } from 'express';
import { createNachuiServer } from 'nachui-mcp';
import { McpSources } from './mcp.sources';

@Controller('mcp')
export class McpController {
  constructor(private readonly sources: McpSources) {}

  @Post()
  async handle(@Req() req: Request, @Res() res: Response) {
    const server = createNachuiServer(this.sources, { siteUrl: this.sources.siteUrl });
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });

    res.on('close', () => {
      void transport.close();
      void server.close();
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  }

  @All()
  @HttpCode(405)
  methodNotAllowed(@Res({ passthrough: true }) res: Response) {
    res.setHeader('Allow', 'POST');
    return {
      jsonrpc: '2.0',
      error: { code: -32000, message: 'Method not allowed. Send JSON-RPC messages with POST.' },
      id: null,
    };
  }
}
