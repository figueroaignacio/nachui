import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    target: 'node18',
    dts: true,
    clean: true,
    sourcemap: false,
  },
  {
    entry: { cli: 'src/cli.ts' },
    format: ['esm'],
    target: 'node18',
    clean: false,
    minify: true,
    sourcemap: false,
    banner: {
      js: '#!/usr/bin/env node',
    },
  },
]);
