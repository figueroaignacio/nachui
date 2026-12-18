import enComponents from '../locales/en/components.json';
import enDocs from '../locales/en/docs.json';
import enPages from '../locales/en/pages.json';
import enSections from '../locales/en/sections.json';
import enSiteConfig from '../locales/en/siteConfig.json';
import enUi from '../locales/en/ui.json';
import esComponents from '../locales/es/components.json';
import esDocs from '../locales/es/docs.json';
import esPages from '../locales/es/pages.json';
import esSections from '../locales/es/sections.json';
import esSiteConfig from '../locales/es/siteConfig.json';
import esUi from '../locales/es/ui.json';

export const namespaces = {
  en: {
    ui: enUi,
    sections: enSections,
    components: enComponents,
    docs: enDocs,
    siteConfig: enSiteConfig,
    pages: enPages,
  },
  es: {
    ui: esUi,
    sections: esSections,
    components: esComponents,
    docs: esDocs,
    siteConfig: esSiteConfig,
    pages: esPages,
  },
} as const;
