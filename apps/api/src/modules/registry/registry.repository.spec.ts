import type { RegistryItem } from './registry.items';
import { RegistryRepository } from './registry.repository';

const item = (slug: string): RegistryItem => {
  const [type = '', name = ''] = slug.split('/');
  return {
    name,
    slug,
    type,
    code: `export const file = '${slug}';`,
    dependencies: ['react'],
    registryDependencies: ['lib/cn'],
  };
};

describe('RegistryRepository', () => {
  const repository = new RegistryRepository(['ui/button', 'ui/tool', 'ai/tool'].map(item));

  it('lists every item without its code', () => {
    expect(repository.findAll().map(({ slug }) => slug)).toEqual([
      'ui/button',
      'ui/tool',
      'ai/tool',
    ]);
    expect(repository.findAll()[0]).not.toHaveProperty('code');
  });

  it.each(['%', 'but_ton', '../button', 'ui/button/extra'])('rejects %p', (input) => {
    expect(repository.resolve(input)).toEqual({ status: 'invalid' });
  });

  it('finds an item by full name or by bare name, in any case', () => {
    const found = { status: 'found', component: item('ui/button') };
    expect(repository.resolve('UI/Button')).toEqual(found);
    expect(repository.resolve(' button ')).toEqual(found);
  });

  it('reports ambiguity with sorted candidates', () => {
    expect(repository.resolve('tool')).toEqual({
      status: 'ambiguous',
      candidates: ['ai/tool', 'ui/tool'],
    });
  });

  it('reports names nobody has', () => {
    expect(repository.resolve('missing')).toEqual({ status: 'not-found' });
    expect(repository.resolve('ai/button')).toEqual({ status: 'not-found' });
  });
});
