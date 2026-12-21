import * as p from '@clack/prompts';
import kleur from 'kleur';

import { api, type RegistryEntry } from '@nachui/registry-client';

import { reportError } from '../lib/errors.js';
import { SUPPORT_FAMILIES } from '../lib/layout.js';
import { withSpinner } from '../lib/spinner.js';
import { plural } from '../lib/text.js';

function familyOf(entry: { slug: string; type?: string | null }): string {
  const [family, name] = entry.slug.split('/');
  return name === undefined ? (entry.type ?? 'ui') : (family ?? 'ui');
}

function componentsOf(entries: RegistryEntry[]): RegistryEntry[] {
  return entries
    .filter((entry) => !SUPPORT_FAMILIES.has(familyOf(entry)))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function listCommand() {
  try {
    const components = componentsOf(
      await withSpinner(
        {
          start: 'Loading components…',
          success: (entries) =>
            `Found ${plural(componentsOf(entries).length, 'component', 'components')}.`,
          failure: "Couldn't load the components.",
        },
        () => api.getComponents(),
      ),
    );

    if (components.length === 0) {
      p.log.warn('The NachUI registry has no components right now. Try again in a few minutes.');
      return;
    }

    p.log.step(kleur.cyan('Components you can add:'));

    for (const c of components) {
      console.log(`  ${kleur.green('→')} ${kleur.bold(c.name)} ${kleur.gray(`(${c.slug})`)}`);
      if (c.dependencies.length > 0) {
        console.log(`    ${kleur.dim(`npm packages: ${c.dependencies.join(', ')}`)}`);
      }
    }
    console.log('');

    p.note(`Add one with ${kleur.cyan('npx nachui add <name>')}`, 'Next');
  } catch (error) {
    reportError(error);
  }
}
