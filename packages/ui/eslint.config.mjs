import { config } from '@nachui/eslint-config';

export default [
  ...config,
  {
    files: ['scripts/**/*.{js,mjs}'],
    languageOptions: {
      globals: { console: 'readonly', process: 'readonly' },
    },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'jsx-a11y/label-has-associated-control': [
        'error',
        { controlComponents: ['Checkbox', 'Radio', 'Switch', 'Input', 'Textarea'], depth: 3 },
      ],
    },
  },
  {
    // instead of with inline eslint-disable comments.
    files: ['src/components/tooltip.tsx', 'src/components/hover-card.tsx'],
    rules: {
      'jsx-a11y/no-noninteractive-tabindex': 'off',
    },
  },
  {
    files: ['src/components/resizable.tsx'],
    rules: {
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
    },
  },
  {
    files: ['src/components/context-menu.tsx'],
    rules: {
      'jsx-a11y/no-static-element-interactions': 'off',
    },
  },
];
