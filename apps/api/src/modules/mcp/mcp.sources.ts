import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Component } from '@repo/db';
import {
  createDocsCatalog,
  type ComponentLookup,
  type DocPage,
  type NachuiSources,
  type RegistryEntry,
  type RegistryItem,
  type ThemeAssets,
} from 'nachui-mcp';
import type { Env } from '../../config/env';
import { RegistryRepository } from '../registry/registry.repository';
import { ThemesService } from '../themes/themes.service';

type RegistryRow = Pick<
  Component,
  'name' | 'slug' | 'type' | 'dependencies' | 'registryDependencies'
>;

function toEntry(row: RegistryRow): RegistryEntry {
  return {
    name: row.name,
    slug: row.slug,
    type: row.type,
    dependencies: row.dependencies ?? [],
    registryDependencies: row.registryDependencies ?? [],
  };
}

/**
 * The MCP server's data, read in process: the registry from Postgres, themes
 * from disk and the docs catalog from the web app, cached like the published
 * package does.
 */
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

  /**
   * Tool results reach whoever calls the public endpoint, so a database or
   * filesystem failure is logged here and answered with a plain message.
   */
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

  async listComponents(): Promise<RegistryEntry[]> {
    return (await this.guard('registry', () => this.registry.findAll())).map(toEntry);
  }

  async getComponent(slug: string): Promise<ComponentLookup> {
    const result = await this.guard('registry', () => this.registry.resolve(slug));
    if (result.status !== 'found') return result;

    const component: RegistryItem = { ...toEntry(result.component), code: result.component.code };
    return { status: 'found', component };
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
