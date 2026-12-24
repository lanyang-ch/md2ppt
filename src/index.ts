import fs from 'node:fs/promises';
import path from 'node:path';
import { layoutDeck } from './layout/index.js';
import { parseMarkdownToDeck } from './parser/index.js';
import { renderDeckToPptxBuffer } from './renderer/pptx.js';
import { listThemes, resolveTheme } from './themes/index.js';
import type { LaidOutDeck, SlideWarning, Theme } from './types.js';

export * from './types.js';
export { parseMarkdownToDeck, layoutDeck, renderDeckToPptxBuffer, listThemes, resolveTheme };

export interface CompileOptions {
  theme?: string;
  baseDir?: string;
}

export interface CompileResult {
  deck: LaidOutDeck;
  theme: Theme;
  buffer: Buffer;
  warnings: SlideWarning[];
}

export async function compileMarkdownToPptx(
  markdown: string,
  options?: CompileOptions,
): Promise<CompileResult> {
  const parsedDeck = parseMarkdownToDeck(markdown, {
    themeOverride: options?.theme,
  });

  if (parsedDeck.slides.length === 0) {
    throw new Error('Markdown 内容为空，未能解析出任何幻灯片页面');
  }

  const theme = resolveTheme(parsedDeck.themeName);
  const laidOutDeck = layoutDeck(parsedDeck, theme);
  const { buffer, warnings } = await renderDeckToPptxBuffer(laidOutDeck, theme, {
    baseDir: options?.baseDir,
  });

  return {
    deck: laidOutDeck,
    theme,
    buffer,
    warnings,
  };
}

/**
 * Resolve output `.pptx` path:
 * - No `outputOption`: same directory as input file with `.pptx` extension.
 * - `outputOption` ends with `/` or `\` or points to an existing directory: `<dir>/<inputBaseName>.pptx`.
 * - Otherwise: use `outputOption` directly (auto-append `.pptx` if no extension).
 */
export async function resolveOutputPath(
  inputPath: string,
  outputOption?: string,
): Promise<string> {
  const absInput = path.resolve(inputPath);
  const parsedInput = path.parse(absInput);
  const defaultFileName = `${parsedInput.name}.pptx`;

  if (!outputOption) {
    return path.join(parsedInput.dir, defaultFileName);
  }

  const endsWithSeparator =
    outputOption.endsWith('/') || outputOption.endsWith(path.sep);
  const absOut = path.resolve(outputOption);

  if (endsWithSeparator) {
    return path.join(absOut, defaultFileName);
  }

  try {
    const stat = await fs.stat(absOut);
    if (stat.isDirectory()) {
      return path.join(absOut, defaultFileName);
    }
  } catch {
    // Target does not exist yet; treat as file path unless it has no extension and no trailing slash.
  }

  return path.extname(absOut) ? absOut : `${absOut}.pptx`;
}

export async function compileMarkdownFile(
  inputPath: string,
  options?: { output?: string; theme?: string },
): Promise<CompileResult & { inputPath: string; outputPath: string }> {
  const absInput = path.resolve(inputPath);
  const markdown = await fs.readFile(absInput, 'utf8');
  const outputPath = await resolveOutputPath(absInput, options?.output);

  const result = await compileMarkdownToPptx(markdown, {
    theme: options?.theme,
    baseDir: path.dirname(absInput),
  });

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, result.buffer);

  return {
    ...result,
    inputPath: absInput,
    outputPath,
  };
}
