import { Injectable } from '@nestjs/common';
import { catalogPath, catalogSlug, type CatalogDir } from '@nachui/ai/studio-core';
import { RegistryRepository } from '../registry/registry.repository';

const TTL_MS = 5 * 60 * 1000;

type CatalogRow = { slug: string; registryDependencies: string[] };

@Injectable()
export class CatalogService {
  private rows: { at: number; value: Promise<Map<string, CatalogRow>> } | null = null;
  private readonly sources = new Map<string, { at: number; value: Promise<string | null> }>();

  constructor(private readonly registry: RegistryRepository) {}

  private all(): Promise<Map<string, CatalogRow>> {
    if (!this.rows || Date.now() - this.rows.at > TTL_MS) {
      const value = this.registry
        .findAll()
        .then(
          (rows) =>
            new Map(
              rows.map((row) => [
                row.slug,
                { slug: row.slug, registryDependencies: row.registryDependencies ?? [] },
              ]),
            ),
        );
      value.catch(() => {
        this.rows = null;
      });
      this.rows = { at: Date.now(), value };
    }
    return this.rows.value;
  }

  async listImportPaths(): Promise<string[]> {
    const rows = await this.all();
    return [...rows.keys()]
      .map(catalogPath)
      .filter((path): path is string => path !== null)
      .sort();
  }

  async source(dir: CatalogDir, name: string): Promise<string | null> {
    const slug = catalogSlug(dir, name);
    const cached = this.sources.get(slug);
    if (cached && Date.now() - cached.at < TTL_MS) return cached.value;
    const value = this.registry.findBySlug(slug).then((row) => row?.code ?? null);
    this.sources.set(slug, { at: Date.now(), value });
    return value;
  }

  async closure(slugs: string[]): Promise<string[]> {
    const rows = await this.all();
    const seen = new Set<string>();
    const queue = [...slugs];
    while (queue.length > 0) {
      const slug = queue.shift() as string;
      if (seen.has(slug) || !rows.has(slug)) continue;
      seen.add(slug);
      queue.push(...(rows.get(slug)?.registryDependencies ?? []));
    }
    return [...seen].sort();
  }
}
