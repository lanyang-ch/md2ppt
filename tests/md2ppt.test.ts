import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  compileMarkdownFile,
  compileMarkdownToPptx,
  layoutDeck,
  listThemes,
  parseMarkdownToDeck,
  resolveOutputPath,
  resolveTheme,
} from '../src/index.js';

describe('parseMarkdownToDeck', () => {
  it('generates a cover slide from frontmatter and splits explicitly on ---', () => {
    const md = `---
title: 测试文稿
subtitle: 副标题
author: 蓝阳
date: 2026-12-24
theme: tech-dark
---

# 第一章

章节引导语

---

## 核心要点

- **加粗** 与 \`行内代码\`
  - 子要点

<!-- notes: 演讲备注内容 -->
`;

    const deck = parseMarkdownToDeck(md);
    expect(deck.themeName).toBe('tech-dark');
    expect(deck.meta.date).toBe('2026-12-24');
    expect(deck.slides).toHaveLength(3);

    expect(deck.slides[0]).toMatchObject({
      index: 1,
      layout: 'cover',
      title: '测试文稿',
      subtitle: '副标题',
      metaLine: '蓝阳  |  2026-12-24',
    });

    expect(deck.slides[1]).toMatchObject({
      index: 2,
      layout: 'section',
      title: '第一章',
      subtitle: '章节引导语',
    });

    expect(deck.slides[2]).toMatchObject({
      index: 3,
      layout: 'content',
      title: '核心要点',
      notes: '演讲备注内容',
    });

    const listBlock = deck.slides[2].blocks[0];
    expect(listBlock.type).toBe('list');
    if (listBlock.type === 'list') {
      expect(listBlock.items[0].runs.some((r) => r.bold && r.text === '加粗')).toBe(true);
      expect(listBlock.items[0].runs.some((r) => r.code && r.text === '行内代码')).toBe(true);
      expect(listBlock.items[0].children).toHaveLength(1);
    }
  });

  it('auto-splits by H1/H2 when no --- exists and keeps leading layout directive attached', () => {
    const md = `# 章节一

概述内容

<!-- layout: two-col -->
## 双栏比较

左侧内容

::right::

右侧内容

## 代码示例

\`\`\`ts
const x = 1;
\`\`\`
`;

    const deck = parseMarkdownToDeck(md);
    expect(deck.slides).toHaveLength(3);
    expect(deck.slides[0].layout).toBe('section');
    expect(deck.slides[1].layout).toBe('two-col');
    expect(deck.slides[1].blocks).toHaveLength(1);
    expect(deck.slides[1].rightBlocks).toHaveLength(1);
    expect(deck.slides[2].layout).toBe('code');
  });

  it('infers table layout and records warning for invalid layout directive', () => {
    const md = `<!-- layout: unknown-grid -->
## 对比表

| 列 A | 列 B |
| --- | --- |
| 1 | 2 |
`;

    const deck = parseMarkdownToDeck(md);
    expect(deck.slides).toHaveLength(1);
    expect(deck.slides[0].layout).toBe('table');
    expect(deck.slides[0].warnings).toHaveLength(1);
    expect(deck.slides[0].warnings[0].code).toBe('INVALID_LAYOUT');
  });
});

describe('layoutDeck & overflow detection', () => {
  it('emits OVERFLOW warning when a slide has too many bullet items', () => {
    const bullets = Array.from(
      { length: 18 },
      (_, i) => `- 第 ${i + 1} 条非常长的演示文稿要点内容，用来测试确定性布局引擎的溢出预警能力`,
    ).join('\n');

    const md = `## 过载内容页\n\n${bullets}`;
    const deck = parseMarkdownToDeck(md);
    const laidOut = layoutDeck(deck, resolveTheme('minimal-light'));

    expect(laidOut.slides[0].warnings.some((w) => w.code === 'OVERFLOW')).toBe(true);
    expect(laidOut.slides[0].estimatedHeight).toBeGreaterThan(
      laidOut.slides[0].availableHeight,
    );
  });
});

describe('resolveOutputPath', () => {
  it('defaults to same directory and basename with .pptx extension', async () => {
    const out = await resolveOutputPath('/tmp/notes/weekly.md');
    expect(out).toBe(path.resolve('/tmp/notes/weekly.pptx'));
  });

  it('appends basename.pptx when output ends with slash or is an existing directory', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'md2ppt-path-'));
    try {
      const outSlash = await resolveOutputPath('/tmp/notes/talk.md', `${tmpDir}/`);
      expect(outSlash).toBe(path.join(tmpDir, 'talk.pptx'));

      const outExistingDir = await resolveOutputPath('/tmp/notes/talk.md', tmpDir);
      expect(outExistingDir).toBe(path.join(tmpDir, 'talk.pptx'));

      const outFile = await resolveOutputPath('/tmp/notes/talk.md', path.join(tmpDir, 'custom'));
      expect(outFile).toBe(path.join(tmpDir, 'custom.pptx'));
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('compileMarkdownToPptx & error handling', () => {
  it('throws clear errors on empty markdown or unknown theme', async () => {
    await expect(compileMarkdownToPptx('   \n  ')).rejects.toThrow('未能解析出任何幻灯片');
    await expect(
      compileMarkdownToPptx('## 标题\n\n正文', { theme: 'non-existent' }),
    ).rejects.toThrow('未知主题');
  });

  it('emits MISSING_IMAGE warning without crashing when image is missing', async () => {
    const md = `## 图片页\n\n![架构图](./does-not-exist.png)`;
    const res = await compileMarkdownToPptx(md);
    expect(res.warnings.some((w) => w.code === 'MISSING_IMAGE')).toBe(true);
    expect(res.buffer.subarray(0, 2).toString('utf8')).toBe('PK');
  });

  it('compiles examples/demo.md end-to-end into a valid .pptx file', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'md2ppt-e2e-'));
    try {
      const demoPath = path.resolve('examples/demo.md');
      const outPath = path.join(tmpDir, 'demo.pptx');
      const result = await compileMarkdownFile(demoPath, { output: outPath });

      expect(result.deck.slides).toHaveLength(7);
      expect(result.warnings).toHaveLength(0);

      const stat = await fs.stat(outPath);
      expect(stat.size).toBeGreaterThan(15_000);

      // Verify ZIP magic bytes (PPTX is an OpenXML ZIP archive)
      const head = (await fs.readFile(outPath)).subarray(0, 2).toString('utf8');
      expect(head).toBe('PK');
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('registers all 6 built-in themes with valid tokens and compiles demo cleanly for each', async () => {
    const themes = listThemes();
    const names = themes.map((t) => t.name);
    expect(names).toEqual([
      'minimal-light',
      'tech-dark',
      'editorial-warm',
      'business-navy',
      'forest-zen',
      'cyber-slate',
    ]);

    const hexPattern = /^[0-9A-F]{6}$/;
    const demoMd = await fs.readFile(path.resolve('examples/demo.md'), 'utf8');

    for (const theme of themes) {
      expect(resolveTheme(theme.name)).toBe(theme);
      for (const value of Object.values(theme.colors)) {
        expect(value).toMatch(hexPattern);
      }
      expect(theme.style.cardRadius).toBeGreaterThanOrEqual(0);

      const compiled = await compileMarkdownToPptx(demoMd, { theme: theme.name });
      expect(compiled.theme.name).toBe(theme.name);
      expect(compiled.deck.slides).toHaveLength(7);
      expect(compiled.warnings).toHaveLength(0);
      expect(compiled.buffer.subarray(0, 2).toString('utf8')).toBe('PK');
      expect(compiled.buffer.length).toBeGreaterThan(15_000);
    }
  });
});
