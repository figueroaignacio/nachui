import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'NachUI',
    brandUrl: 'https://nachui.tech',
    brandImage: './nachui-logo.svg',
    brandTarget: '_blank',
    colorPrimary: '#1f1d1c',
    colorSecondary: '#1f1d1c',
    appBg: '#f6f3ec',
    appContentBg: '#fdfcf9',
    appBorderColor: '#dcd6d0',
    appBorderRadius: 12,
    textColor: '#191816',
    textMutedColor: '#5c5751',
    barBg: '#fdfcf9',
    fontBase: '"Hanken Grotesk", ui-sans-serif, system-ui, sans-serif',
    fontCode: '"DM Mono", ui-monospace, monospace',
  }),
});
