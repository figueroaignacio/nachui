import { Inject, Injectable } from '@nestjs/common';
import { REGISTRY_ITEMS, type RegistryItem } from './registry.items';
import { normalizeSlug } from './slug';

export type RegistryEntry = Omit<RegistryItem, 'code'>;

export type SlugResolution =
  | { status: 'found'; component: RegistryItem }
  | { status: 'not-found' }
  | { status: 'invalid' }
  | { status: 'ambiguous'; candidates: string[] };

@Injectable()
export class RegistryRepository {
  private readonly items: ReadonlyMap<string, RegistryItem>;
  private readonly entries: RegistryEntry[];

  constructor(@Inject(REGISTRY_ITEMS) items: RegistryItem[]) {
    this.items = new Map(items.map((item) => [item.slug, item]));
    this.entries = items.map(({ name, slug, type, dependencies, registryDependencies }) => ({
      name,
      slug,
      type,
      dependencies,
      registryDependencies,
    }));
  }

  findAll(): RegistryEntry[] {
    return this.entries;
  }

  findBySlug(slug: string): RegistryItem | undefined {
    return this.items.get(slug.toLowerCase());
  }

  resolve(input: string): SlugResolution {
    const value = normalizeSlug(input);
    if (!value) return { status: 'invalid' };

    const candidates = value.includes('/')
      ? [value]
      : this.entries.filter(({ name }) => name === value).map(({ slug }) => slug);
    if (candidates.length > 1) return { status: 'ambiguous', candidates: candidates.sort() };

    const component = candidates[0] ? this.items.get(candidates[0]) : undefined;
    return component ? { status: 'found', component } : { status: 'not-found' };
  }
}
