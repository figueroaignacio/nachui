import { config } from '@nachui/eslint-config';

export default [
  {
    ignores: ['scripts/check-links.mjs', 'scripts/check-size.mjs', 'scripts/lib.mjs', '.pedd/**'],
  },
  ...config,
];
