import { Injectable } from '@nestjs/common';
import { Component, components, db, eq, like, NewComponent } from '@nachui/db';
import { normalizeSlug } from './slug';

export type SlugResolution =
  | { status: 'found'; component: Component }
  | { status: 'not-found' }
  | { status: 'invalid' }
  | { status: 'ambiguous'; candidates: string[] };

@Injectable()
export class RegistryRepository {
  async findAll() {
    return await db
      .select({
        name: components.name,
        slug: components.slug,
        type: components.type,
        dependencies: components.dependencies,
        registryDependencies: components.registryDependencies,
      })
      .from(components);
  }

  async findBySlug(slug: string): Promise<Component | undefined> {
    const [result] = await db
      .select()
      .from(components)
      .where(eq(components.slug, slug.toLowerCase()));
    return result;
  }

  async resolve(input: string): Promise<SlugResolution> {
    const value = normalizeSlug(input);

    if (!value) return { status: 'invalid' };

    if (value.includes('/')) {
      const component = await this.findBySlug(value);
      return component ? { status: 'found', component } : { status: 'not-found' };
    }

    const matches = await db
      .select()
      .from(components)
      .where(like(components.slug, `%/${value}`));

    if (matches.length === 0) {
      const legacy = await this.findBySlug(value);
      return legacy ? { status: 'found', component: legacy } : { status: 'not-found' };
    }

    if (matches.length > 1) {
      return { status: 'ambiguous', candidates: matches.map((m) => m.slug).sort() };
    }

    return { status: 'found', component: matches[0] };
  }

  async upsert(data: NewComponent) {
    return await db
      .insert(components)
      .values(data)
      .onConflictDoUpdate({
        target: components.slug,
        set: { ...data, updatedAt: new Date() },
      });
  }
}
