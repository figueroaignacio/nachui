import { RegistryRepository } from '../registry/registry.repository';
import { CatalogService } from './catalog.service';

const DEPENDENCIES: Record<string, string[]> = {
  'ui/card': ['lib/cn'],
  'ui/button': ['lib/cn', 'lib/motion'],
  'ai/tool': ['lib/cn'],
  'lib/cn': [],
  'lib/motion': [],
};

describe('CatalogService', () => {
  const catalog = new CatalogService(
    new RegistryRepository(
      Object.entries(DEPENDENCIES).map(([slug, registryDependencies]) => ({
        name: slug.split('/')[1] ?? '',
        slug,
        type: slug.split('/')[0] ?? '',
        code: `source of ${slug}`,
        dependencies: [],
        registryDependencies,
      })),
    ),
  );

  it('lists import paths', () => {
    expect(catalog.listImportPaths()).toEqual([
      'ai/tool',
      'components/button',
      'components/card',
      'lib/cn',
      'lib/motion',
    ]);
  });

  it('follows registry dependencies like the CLI', () => {
    expect(catalog.closure(['ui/card', 'ui/button', 'ui/missing'])).toEqual([
      'lib/cn',
      'lib/motion',
      'ui/button',
      'ui/card',
    ]);
  });

  it('reads sources by import path', () => {
    expect(catalog.source('components', 'card')).toBe('source of ui/card');
    expect(catalog.source('components', 'chart')).toBeNull();
  });
});
