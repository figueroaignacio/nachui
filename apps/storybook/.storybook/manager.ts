import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'NachUI',
    brandUrl: 'https://nachui.tech',
    brandImage: './nachui-logo.svg',
    brandTarget: '_blank',
    colorPrimary: '#1e1e1e',
    colorSecondary: '#1e1e1e',
    appBg: '#f3efe9',
    appContentBg: '#fefdfb',
    appBorderColor: '#dad5cd',
    appBorderRadius: 12,
    textColor: '#181818',
    textMutedColor: '#5b5751',
    barBg: '#fefdfb',
    fontBase: '"Hanken Grotesk", ui-sans-serif, system-ui, sans-serif',
    fontCode: '"DM Mono", ui-monospace, monospace',
  }),
});
