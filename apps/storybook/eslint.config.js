import { config } from '@nachui/eslint-config';

export default [...config, { ignores: ['src/generated/**', 'storybook-static/**'] }];
