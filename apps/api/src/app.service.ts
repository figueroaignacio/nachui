import { Injectable, Logger } from '@nestjs/common';
import { DatabaseHealth } from './common/health/database-health';

const ENDPOINTS: [string, string, string][] = [
  ['GET', '/api/v1', 'This page'],
  ['GET', '/api/v1/health', 'Whether the API and its database are working'],
  ['GET', '/api/v1/registry', 'Every component'],
  ['GET', '/api/v1/registry/button', 'One component by name'],
  ['GET', '/api/v1/registry/ui/button', 'One component by full name'],
  ['GET', '/api/v1/themes', 'Every theme'],
  ['GET', '/api/v1/themes/default', 'One theme: its stylesheet, lib/cn.ts and nachui.json'],
  ['POST', '/api/v1/mcp', 'The NachUI MCP server over Streamable HTTP'],
  ['POST', '/api/v1/chat', 'The docs assistant'],
];

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor(private readonly databaseHealth: DatabaseHealth) {}

  getWelcomeMessage(): string {
    const uptime = this.formatUptime(process.uptime());
    const endpoints = ENDPOINTS.map(
      ([method, path, what]) => `  ${method.padEnd(5)}${path.padEnd(28)}${what}`,
    ).join('\n');

    return `NachUI API

Components, themes and docs for the NachUI CLI and MCP server.
Docs: https://nachui.tech

Endpoints
${endpoints}

Uptime  ${uptime}
Source  https://github.com/figueroaignacio/nachui
`;
  }

  async getHealthCheck() {
    const database = await this.databaseHealth.check();
    const healthy = database.status === 'up';

    if (!healthy) {
      this.logger.error(`Health check: database is down (${database.error})`);
    }

    return {
      status: healthy ? ('ok' as const) : ('degraded' as const),
      engine: 'NestJS + Drizzle',
      database: {
        status: database.status,
        latencyMs: database.latencyMs,
      },
      message: healthy
        ? 'The API and its database are working.'
        : "The database isn't answering, so the registry can't serve components. Try again in a few minutes.",
      timestamp: new Date().toISOString(),
      system: {
        memory: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        node: process.version,
        platform: process.platform,
      },
    };
  }

  getSecretQuote(): string {
    const quotes = [
      'Copy the code, then make it yours.',
      'A component you can read is a component you can fix.',
      'Tokens first, then components.',
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  }

  getBlameResponse() {
    return {
      message: 'Found a bug in NachUI? Report it with the steps that cause it.',
      issues: 'https://github.com/figueroaignacio/nachui/issues',
      docs: 'https://nachui.tech',
    };
  }

  private formatUptime(seconds: number): string {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const parts: string[] = [];
    if (d > 0) parts.push(`${d}d`);
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    if (s > 0) parts.push(`${s}s`);
    return parts.join(' ') || '0s';
  }
}
