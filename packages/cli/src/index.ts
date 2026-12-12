import * as p from '@clack/prompts';
import { Command } from 'commander';
import kleur from 'kleur';
import { createRequire } from 'node:module';

import { addCommand } from './commands/add.js';
import { initCommand } from './commands/init.js';
import { listCommand } from './commands/list.js';
import { removeCommand } from './commands/remove.js';
import { updateCommand } from './commands/update.js';

const { version } = createRequire(import.meta.url)('../package.json') as { version: string };

function intro() {
  console.log('');
  p.intro(kleur.bgCyan().black(' NachUI CLI '));
}

const program = new Command();

program
  .name('nachui')
  .description('Add NachUI components to your project as source files')
  .version(version, '-v, --version', 'Show the version')
  .helpOption('-h, --help', 'Show help')
  .helpCommand('help [command]', 'Show help for a command')
  .showHelpAfterError(true);

program
  .command('init')
  .description('Set up NachUI in your project: the theme tokens, nachui.json and lib/cn.ts')
  .option(
    '-y, --yes',
    'Skip the questions: use the default theme, keep your styles and your lib/cn.ts, install the npm packages',
  )
  .option('-t, --theme <name>', 'Use this theme instead of asking')
  .action(async (options: { yes?: boolean; theme?: string }) => {
    intro();
    await initCommand(options);
  });

program
  .command('add')
  .description('Add components and the shared files they import')
  .argument('<components...>', 'Component names, like button or ui/button')
  .option('-o, --overwrite', 'Replace files that differ from the registry version')
  .option('-y, --yes', 'Skip the questions: install npm packages, keep files that differ')
  .action(async (components: string[], options: { overwrite?: boolean; yes?: boolean }) => {
    intro();
    await addCommand(components, options);
  });

program
  .command('list')
  .description('List every component you can add')
  .action(async () => {
    intro();
    await listCommand();
  });

program
  .command('update')
  .description('Replace an installed component with its latest version')
  .argument('<component>', 'Component name, like button or ui/button')
  .option('-y, --yes', 'Skip the questions and replace it (shared files you changed are kept)')
  .action(async (component: string, options: { yes?: boolean }) => {
    intro();
    await updateCommand(component, options);
  });

program
  .command('remove')
  .description("Delete an installed component's file")
  .argument('<component>', 'Component name, like button or ui/button')
  .option('-y, --yes', 'Skip the confirmation')
  .action(async (component: string, options: { yes?: boolean }) => {
    intro();
    await removeCommand(component, options);
  });

await program.parseAsync();
