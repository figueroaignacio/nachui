import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';

const THEMES_DIR =
  [path.resolve(__dirname, 'css'), path.resolve(__dirname, 'modules/themes/css')].find((dir) =>
    existsSync(dir),
  ) ?? path.resolve(__dirname, 'css');

export const THEME_NAME_PATTERN = /^[a-z0-9-]+$/;

export const CN_SOURCE = `import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;

export const NACHUI_CONFIG = {
  $schema: 'https://nachui.vercel.app/schema.json',
  style: 'oklch',
  baseDir: 'src',
  tailwind: {
    css: '',
  },
  aliases: {
    components: '@/components',
    utils: '@/lib/cn',
  },
};

@Injectable()
export class ThemesService {
  async getThemeConfig(theme: string = 'default') {
    if (!THEME_NAME_PATTERN.test(theme)) {
      throw new BadRequestException(
        `"${theme}" can't be a theme name. Use lowercase letters, numbers and dashes, like "default".`,
      );
    }

    const themePath = path.join(THEMES_DIR, `${theme}.css`);

    if (!existsSync(themePath)) {
      const available = await this.getAllThemes();
      throw new NotFoundException(
        `There is no theme "${theme}". Available: ${available.join(', ')}.`,
      );
    }

    const css = await fs.readFile(themePath, 'utf8');

    return {
      css,
      config: structuredClone(NACHUI_CONFIG),
      utils: CN_SOURCE,
    };
  }

  async getAllThemes() {
    const files = await fs.readdir(THEMES_DIR);
    return files
      .filter((file) => file.endsWith('.css'))
      .map((file) => file.slice(0, -'.css'.length))
      .filter((name) => THEME_NAME_PATTERN.test(name))
      .sort();
  }
}
