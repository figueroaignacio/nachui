import fs from 'node:fs/promises';
import path from 'node:path';

import { fromRepoRoot } from '@/lib/repo-root';
import { BRICK_REGISTRY } from '@nachui/ui/registry';

export type BrickSourceFile = {
  filePath: string;
  code: string;
};

const BRICKS: Record<string, Record<string, string>> = BRICK_REGISTRY;
const SOURCE_FILE = /\.(ts|tsx|css|mdx)$/;

export async function getBrickSourceCode(
  category: string,
  brickId: string,
): Promise<{ files: BrickSourceFile[] | null; error?: string }> {
  const relativeDir = BRICKS[category]?.[brickId];

  if (!relativeDir) {
    return { files: null, error: `Brick "${brickId}" not found in category "${category}".` };
  }

  try {
    const entries = await fs.readdir(fromRepoRoot(relativeDir), { recursive: true });
    const files = await Promise.all(
      entries
        .filter((entry) => SOURCE_FILE.test(entry))
        .map(async (entry) => {
          const filePath = path.join(relativeDir, entry);
          return { filePath, code: await fs.readFile(fromRepoRoot(filePath), 'utf-8') };
        }),
    );
    return { files: files.sort((a, b) => a.filePath.localeCompare(b.filePath)) };
  } catch {
    return { files: null, error: `Could not read source for brick "${brickId}".` };
  }
}
