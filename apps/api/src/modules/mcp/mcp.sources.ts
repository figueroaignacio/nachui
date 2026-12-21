import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createDocsCatalog,
  type ComponentLookup,
  type DocPage,
  type NachuiSources,
  type RegistryEntry,
  type ThemeAssets,
} from 'nachui-mcp';
import type { Env } from '../../config/env';
import { RegistryRepository } from '../registry/registry.repository';
import { ThemesService } from '../themes/themes.service';

@Injectable()
export class McpSources implements NachuiSources {
  private readonly logger = new Logger(McpSources.name);
  readonly siteUrl: string;
  private readonly docs: () => Promise<DocPage[]>;

  constructor(
    private readonly registry: RegistryRepository,
    private readonly themes: ThemesService,
    config: ConfigService<Env, true>,
  ) {
    const docsUrl =
      config.get('DOCS_URL', { infer: true }) ?? config.get('FRONTEND_URLS', { infer: true })[0];
    this.siteUrl = (docsUrl ?? 'https://nachui.tech').replace(/\/+$/, '');
    this.docs = createDocsCatalog({ url: this.siteUrl });
  }

  private async guard<T>(what: string, run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (error) {
      this.logger.error(`MCP ${what} failed`, error instanceof Error ? error.stack : error);
      const verb = what === 'docs' ? 'are' : 'is';
      throw new Error(`The NachUI ${what} ${verb} unavailable right now. Try again in a moment.`, {
        cause: error,
      });
    }
  }

  listComponents(): Promise<RegistryEntry[]> {
    return Promise.resolve(this.registry.findAll());
  }

  getComponent(slug: string): Promise<ComponentLookup> {
    return Promise.resolve(this.registry.resolve(slug));
  }

  listDocs(): Promise<DocPage[]> {
    return this.guard('docs', () => this.docs());
  }

  listThemes(): Promise<string[]> {
    return this.guard('theme list', () => this.themes.getAllThemes());
  }

  getTheme(name: string): Promise<ThemeAssets> {
    return this.guard('theme', () => this.themes.getThemeConfig(name));
  }
}
