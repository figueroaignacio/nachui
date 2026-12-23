import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'NachUI',
    brandUrl: 'https://nachui.tech',
    brandImage: './nachui-logo.svg',
    brandTarget: '_blank',
    colorPrimary: '#1e1d1b',
    colorSecondary: '#1e1d1b',
    appBg: '#f3efe9',
    appContentBg: '#fefdfb',
    appBorderColor: '#dad5cd',
    appBorderRadius: 12,
    textColor: '#191816',
    textMutedColor: '#5b5751',
    barBg: '#fefdfb',
    fontBase: '"Hanken Grotesk", ui-sans-serif, system-ui, sans-serif',
    fontCode: '"DM Mono", ui-monospace, monospace',
  }),
});
