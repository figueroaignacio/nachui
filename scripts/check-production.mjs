/* global AbortSignal, console, fetch, process */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SITE = process.env.SITE_URL ?? 'https://nachui.tech';
const API = process.env.NACHUI_API_URL ?? 'https://api-nach-ui.vercel.app/api/v1';
const CHAT_API = process.env.CHAT_API_URL ?? 'https://api.nachui.tech/api/v1';
const CLI = (process.env.NACHUI_CLI ?? 'npx --yes nachui@latest').split(' ');
const REQUEST_TIMEOUT_MS = 20_000;
const CLI_TIMEOUT_MS = 180_000;

async function request(url, options) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
}

const getJson = async (url) => (await request(url)).json();

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

function runCli(cwd, args) {
  const [command, ...prefix] = CLI;
  const result = spawnSync(command, [...prefix, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, CI: '1' },
    input: '',
    timeout: CLI_TIMEOUT_MS,
  });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();
  const reason = output || result.error?.message || 'no output';
  expect(result.status === 0, `nachui ${args.join(' ')} failed: ${reason}`);
}

function installButton() {
  const project = mkdtempSync(join(tmpdir(), 'nachui-check-'));
  try {
    mkdirSync(join(project, 'src'));
    writeFileSync(
      join(project, 'package.json'),
      JSON.stringify({ name: 'nachui-check', private: true, type: 'module' }),
    );
    writeFileSync(join(project, 'package-lock.json'), JSON.stringify({ lockfileVersion: 3 }));
    writeFileSync(join(project, 'src/index.css'), '@import "tailwindcss";\n');

    runCli(project, ['init', '--theme', 'nachui', '--yes']);
    runCli(project, ['add', 'button', '--yes']);

    for (const file of ['nachui.json', 'src/lib/cn.ts', 'src/components/button.tsx']) {
      expect(existsSync(join(project, file)), `the CLI finished but ${file} is missing`);
    }
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

const CHECKS = {
  'Docs site': () => request(`${SITE}/en/docs`),
  'Docs catalog for agents': async () => {
    await getJson(`${SITE}/api/docs`);
    await request(`${SITE}/llms.txt`);
  },
  'API and database': () => getJson(`${API}/health`),
  'Component registry': async () => {
    const button = await getJson(`${API}/registry/ui/button`);
    expect(button.code?.includes('export'), 'the registry has no source for ui/button');
  },
  Themes: () => request(`${API}/themes/nachui`),
  'Remote MCP server': () =>
    request(`${API}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'nachui-check', version: '1.0.0' },
        },
      }),
    }),
  'Docs assistant accepts the site': async () => {
    const response = await request(`${CHAT_API}/chat`, {
      method: 'OPTIONS',
      headers: { Origin: SITE, 'Access-Control-Request-Method': 'POST' },
    });
    expect(
      response.headers.get('access-control-allow-origin') === SITE,
      `the chat endpoint doesn't allow ${SITE}`,
    );
  },
  'nachui-mcp on npm': () => request('https://registry.npmjs.org/nachui-mcp/latest'),
};

async function run([name, check]) {
  try {
    await check();
    return { name };
  } catch (error) {
    return { name, problem: error instanceof Error ? error.message : String(error) };
  }
}

const results = await Promise.all(Object.entries(CHECKS).map(run));
results.push(await run(['Install a component with the CLI', installButton]));

for (const { name, problem } of results) {
  console.log(
    problem ? `FAIL  ${name}\n      ${problem.replaceAll('\n', '\n      ')}` : `ok    ${name}`,
  );
}

const failed = results.filter((result) => result.problem).length;
console.log(`\n${results.length - failed} of ${results.length} checks passed.`);
if (failed > 0) process.exit(1);
