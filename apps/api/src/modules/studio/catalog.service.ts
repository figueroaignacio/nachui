import { Injectable } from '@nestjs/common';
import { catalogPath, catalogSlug, type CatalogDir } from '@nachui/ai/studio-core';
import { RegistryRepository } from '../registry/registry.repository';

@Injectable()
export class CatalogService {
  constructor(private readonly registry: RegistryRepository) {}

  listImportPaths(): string[] {
    return this.registry
      .findAll()
      .map(({ slug }) => catalogPath(slug))
      .filter((path): path is string => path !== null)
      .sort();
  }

  source(dir: CatalogDir, name: string): string | null {
    return this.registry.findBySlug(catalogSlug(dir, name))?.code ?? null;
  }

  closure(slugs: string[]): string[] {
    const seen = new Set<string>();
    const queue = [...slugs];
    for (let slug = queue.shift(); slug !== undefined; slug = queue.shift()) {
      const item = seen.has(slug) ? undefined : this.registry.findBySlug(slug);
      if (!item) continue;
      seen.add(slug);
      queue.push(...item.registryDependencies);
    }
    return [...seen].sort();
  }
}
