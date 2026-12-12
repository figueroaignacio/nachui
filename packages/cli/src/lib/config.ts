import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

export const CONFIG_FILE = 'nachui.json';
export const DEFAULT_BASE_DIR = 'src';

const configSchema = z.looseObject({
  $schema: z.string().optional(),
  style: z.string().optional(),
  baseDir: z.string().optional(),
  tailwind: z.looseObject({ css: z.string().optional() }).optional(),
  aliases: z.record(z.string(), z.string()).optional(),
});

export type NachuiConfig = z.infer<typeof configSchema> & { baseDir: string };

export class ConfigError extends Error {}

/**
 * `baseDir` is where the catalog folders (`components/`, `lib/`, ...) live,
 * relative to the project root. It must stay inside the project.
 */
export function normalizeBaseDir(value: string): string {
  const trimmed = value.trim().replace(/\\/g, '/');
  if (trimmed === '') return '.';

  if (path.posix.isAbsolute(trimmed) || /^[a-zA-Z]:/.test(trimmed)) {
    throw new ConfigError(
      `${CONFIG_FILE} has a problem in "baseDir": "${value}" is a full path. Use a folder inside your project, like "src".`,
    );
  }

  const normalized = path.posix.normalize(trimmed).replace(/\/+$/, '');
  if (normalized === '..' || normalized.startsWith('../')) {
    throw new ConfigError(
      `${CONFIG_FILE} has a problem in "baseDir": "${value}" is outside your project. Use a folder inside it, like "src".`,
    );
  }

  return normalized || '.';
}

const FIELD_RULES: Record<string, string> = {
  baseDir: 'it must be a folder name, like "src"',
  'tailwind.css': 'it must be the path to your stylesheet, like "src/index.css"',
  tailwind: 'it must be an object, like { "css": "src/index.css" }',
  aliases: 'it must map names to paths, like { "components": "@/components" }',
  style: 'it must be text, like "oklch"',
  $schema: 'it must be a URL',
};

const FIX_HINT = `Fix it, or delete ${CONFIG_FILE} and run npx nachui init again.`;

function configProblem(path: PropertyKey[]): string {
  if (path.length === 0) {
    return `${CONFIG_FILE} must be an object, like the one npx nachui init writes. ${FIX_HINT}`;
  }
  const field = path.map(String).join('.');
  const rule = FIELD_RULES[field] ?? FIELD_RULES[field.split('.')[0] ?? ''];
  return rule
    ? `${CONFIG_FILE} has a problem in "${field}": ${rule}.`
    : `${CONFIG_FILE} has a problem in "${field}". ${FIX_HINT}`;
}

/**
 * Validates a parsed `nachui.json`. Files written by nachui 2.0.0 have no
 * `baseDir` and carry `aliases` instead; they read as `baseDir: "src"`.
 */
export function parseConfig(raw: unknown): NachuiConfig {
  const result = configSchema.safeParse(raw);

  if (!result.success) {
    throw new ConfigError(configProblem(result.error.issues[0]?.path ?? []));
  }

  return {
    ...result.data,
    baseDir: normalizeBaseDir(result.data.baseDir ?? DEFAULT_BASE_DIR),
  };
}

/** The project's config, or null when there is no `nachui.json`. */
export function readConfig(cwd: string): NachuiConfig | null {
  const file = path.join(cwd, CONFIG_FILE);
  if (!fs.existsSync(file)) return null;

  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    const reason = error instanceof Error ? ` (${error.message})` : '';
    throw new ConfigError(`${CONFIG_FILE} isn't valid JSON${reason}. ${FIX_HINT}`);
  }

  return parseConfig(raw);
}
