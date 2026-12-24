import matter from 'gray-matter';
import type {
  Blockquote,
  Code,
  Heading,
  Html,
  Image,
  List,
  ListItem,
  Paragraph,
  PhrasingContent,
  Root,
  RootContent,
  Table,
} from 'mdast';
import { toString as mdastToString } from 'mdast-util-to-string';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { DEFAULT_THEME_NAME } from '../themes/index.js';
import {
  VALID_LAYOUTS,
  type Deck,
  type DeckMeta,
  type InlineRun,
  type ListItemNode,
  type Slide,
  type SlideBlock,
  type SlideLayoutType,
  type SlideWarning,
} from '../types.js';

const LAYOUT_COMMENT_RE = /<!--\s*layout\s*:\s*([a-zA-Z0-9_-]+)\s*-->/i;
const NOTES_COMMENT_RE = /<!--\s*notes\s*:\s*([\s\S]*?)-->/i;
const COLUMN_BREAK_MARKER = '::right::';

interface ParsedDirectives {
  explicitLayout?: SlideLayoutType;
  invalidLayoutRaw?: string;
  notes: string[];
}

function normalizeMetaString(value: unknown): string | undefined {
  if (value == null) return undefined;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  const str = String(value).trim();
  return str.length > 0 ? str : undefined;
}

function parseMeta(data: Record<string, unknown>): DeckMeta {
  return {
    title: normalizeMetaString(data.title),
    subtitle: normalizeMetaString(data.subtitle),
    author: normalizeMetaString(data.author),
    date: normalizeMetaString(data.date),
    theme: normalizeMetaString(data.theme),
    footer: normalizeMetaString(data.footer),
  };
}

function isDirectiveHtml(node: RootContent): boolean {
  if (node.type !== 'html') return false;
  const val = node.value.trim();
  return LAYOUT_COMMENT_RE.test(val) || NOTES_COMMENT_RE.test(val);
}

function extractInlineRuns(
  children: PhrasingContent[],
  style: Omit<InlineRun, 'text'> = {},
): InlineRun[] {
  const runs: InlineRun[] = [];

  for (const child of children) {
    switch (child.type) {
      case 'text':
        if (child.value.length > 0) {
          runs.push({ text: child.value, ...style });
        }
        break;
      case 'strong':
        runs.push(...extractInlineRuns(child.children, { ...style, bold: true }));
        break;
      case 'emphasis':
        runs.push(...extractInlineRuns(child.children, { ...style, italic: true }));
        break;
      case 'delete':
        runs.push(...extractInlineRuns(child.children, { ...style, strike: true }));
        break;
      case 'inlineCode':
        runs.push({ text: child.value, ...style, code: true });
        break;
      case 'link':
        runs.push(...extractInlineRuns(child.children, { ...style, link: child.url }));
        break;
      case 'break':
        runs.push({ text: '\n', ...style });
        break;
      case 'image':
        if (child.alt) {
          runs.push({ text: `[图片: ${child.alt}]`, ...style });
        }
        break;
      default: {
        const fallback = mdastToString(child);
        if (fallback.length > 0) {
          runs.push({ text: fallback, ...style });
        }
      }
    }
  }

  return runs;
}

function parseListItems(items: ListItem[]): ListItemNode[] {
  const result: ListItemNode[] = [];

  for (const item of items) {
    const runs: InlineRun[] = [];
    const nestedChildren: ListItemNode[] = [];

    for (const child of item.children) {
      if (child.type === 'paragraph') {
        if (runs.length > 0) {
          runs.push({ text: ' ' });
        }
        runs.push(...extractInlineRuns(child.children));
      } else if (child.type === 'list') {
        nestedChildren.push(...parseListItems(child.children));
      } else {
        const text = mdastToString(child).trim();
        if (text.length > 0) {
          if (runs.length > 0) runs.push({ text: ' ' });
          runs.push({ text });
        }
      }
    }

    if (runs.length > 0 || nestedChildren.length > 0) {
      result.push({
        runs: runs.length > 0 ? runs : [{ text: '' }],
        children: nestedChildren.length > 0 ? nestedChildren : undefined,
      });
    }
  }

  return result;
}

function parseTable(node: Table): SlideBlock {
  const [headerRow, ...bodyRows] = node.children;
  const headers = headerRow
    ? headerRow.children.map((cell) => mdastToString(cell).trim())
    : [];
  const rows = bodyRows.map((row) =>
    row.children.map((cell) => mdastToString(cell).trim()),
  );
  return {
    type: 'table',
    headers,
    rows,
    alignments: node.align ?? undefined,
  };
}

function parseQuote(node: Blockquote): SlideBlock {
  const runs: InlineRun[] = [];
  const lines: string[] = [];

  for (const child of node.children) {
    if (child.type === 'paragraph') {
      if (runs.length > 0) runs.push({ text: '\n' });
      runs.push(...extractInlineRuns(child.children));
      lines.push(mdastToString(child).trim());
    } else {
      const text = mdastToString(child).trim();
      if (text) {
        if (runs.length > 0) runs.push({ text: '\n' });
        runs.push({ text });
        lines.push(text);
      }
    }
  }

  return {
    type: 'quote',
    text: lines.join('\n'),
    runs,
  };
}

function isStandaloneImageParagraph(node: Paragraph): Image | null {
  const meaningful = node.children.filter(
    (c) => !(c.type === 'text' && c.value.trim() === ''),
  );
  if (meaningful.length === 1 && meaningful[0].type === 'image') {
    return meaningful[0];
  }
  return null;
}

function convertNodeToBlock(node: RootContent): SlideBlock | null {
  switch (node.type) {
    case 'heading': {
      const h = node as Heading;
      return {
        type: 'heading',
        depth: h.depth,
        text: mdastToString(h).trim(),
        runs: extractInlineRuns(h.children),
      };
    }
    case 'paragraph': {
      const p = node as Paragraph;
      const standaloneImg = isStandaloneImageParagraph(p);
      if (standaloneImg) {
        return {
          type: 'image',
          url: standaloneImg.url,
          alt: standaloneImg.alt ?? undefined,
        };
      }
      const text = mdastToString(p).trim();
      if (!text) return null;
      return {
        type: 'paragraph',
        text,
        runs: extractInlineRuns(p.children),
      };
    }
    case 'list': {
      const l = node as List;
      const items = parseListItems(l.children);
      if (items.length === 0) return null;
      return {
        type: 'list',
        ordered: Boolean(l.ordered),
        items,
      };
    }
    case 'table':
      return parseTable(node as Table);
    case 'code': {
      const c = node as Code;
      return {
        type: 'code',
        lang: c.lang?.trim() || undefined,
        value: c.value,
      };
    }
    case 'blockquote':
      return parseQuote(node as Blockquote);
    default:
      return null;
  }
}

function splitNodesIntoChunks(nodes: RootContent[]): RootContent[][] {
  const hasExplicitBreak = nodes.some((n) => n.type === 'thematicBreak');

  if (hasExplicitBreak) {
    const chunks: RootContent[][] = [];
    let current: RootContent[] = [];
    for (const node of nodes) {
      if (node.type === 'thematicBreak') {
        if (current.length > 0) {
          chunks.push(current);
          current = [];
        }
      } else {
        current.push(node);
      }
    }
    if (current.length > 0) {
      chunks.push(current);
    }
    return chunks;
  }

  // Auto-split by H1 / H2 when no explicit `---` exists.
  const chunks: RootContent[][] = [];
  let current: RootContent[] = [];

  for (const node of nodes) {
    const isSlideBoundaryHeading =
      node.type === 'heading' && (node.depth === 1 || node.depth === 2);

    if (isSlideBoundaryHeading) {
      // If trailing nodes in `current` are directive comments meant for this heading, carry them over.
      const trailingDirectives: RootContent[] = [];
      while (current.length > 0 && isDirectiveHtml(current[current.length - 1])) {
        trailingDirectives.unshift(current.pop()!);
      }

      if (current.length > 0) {
        chunks.push(current);
      }
      current = [...trailingDirectives, node];
    } else {
      current.push(node);
    }
  }

  if (current.length > 0) {
    chunks.push(current);
  }

  return chunks;
}

function extractDirectives(nodes: RootContent[]): {
  directives: ParsedDirectives;
  contentNodes: RootContent[];
} {
  const directives: ParsedDirectives = { notes: [] };
  const contentNodes: RootContent[] = [];

  for (const node of nodes) {
    if (node.type === 'html') {
      const raw = (node as Html).value;
      const layoutMatch = raw.match(LAYOUT_COMMENT_RE);
      const notesMatch = raw.match(NOTES_COMMENT_RE);

      if (layoutMatch) {
        const candidate = layoutMatch[1].trim().toLowerCase();
        if ((VALID_LAYOUTS as readonly string[]).includes(candidate)) {
          directives.explicitLayout = candidate as SlideLayoutType;
        } else {
          directives.invalidLayoutRaw = layoutMatch[1].trim();
        }
        continue;
      }

      if (notesMatch) {
        const noteText = notesMatch[1].trim();
        if (noteText) directives.notes.push(noteText);
        continue;
      }

      // Skip other raw HTML comments cleanly.
      if (raw.trim().startsWith('<!--') && raw.trim().endsWith('-->')) {
        continue;
      }
    }

    contentNodes.push(node);
  }

  return { directives, contentNodes };
}

function inferLayout(slide: {
  explicitLayout?: SlideLayoutType;
  titleDepth?: 1 | 2;
  title?: string;
  blocks: SlideBlock[];
  rightBlocks?: SlideBlock[];
}): SlideLayoutType {
  if (slide.explicitLayout) return slide.explicitLayout;

  if (slide.rightBlocks && slide.rightBlocks.length > 0) {
    return 'two-col';
  }

  const hasComplexBlock = slide.blocks.some(
    (b) =>
      b.type === 'list' ||
      b.type === 'table' ||
      b.type === 'code' ||
      b.type === 'image',
  );

  if (slide.titleDepth === 1 && !hasComplexBlock && slide.blocks.length <= 2) {
    return 'section';
  }

  const hasTable = slide.blocks.some((b) => b.type === 'table');
  if (hasTable && slide.blocks.length <= 3) {
    return 'table';
  }

  const hasCode = slide.blocks.some((b) => b.type === 'code');
  if (hasCode && slide.blocks.length <= 3) {
    return 'code';
  }

  return 'content';
}

function buildSlideFromChunk(chunk: RootContent[], index: number): Slide {
  const { directives, contentNodes } = extractDirectives(chunk);
  const warnings: SlideWarning[] = [];

  if (directives.invalidLayoutRaw) {
    warnings.push({
      slideIndex: index,
      code: 'INVALID_LAYOUT',
      message: `不支持的版式 "${directives.invalidLayoutRaw}"，已自动回退为智能推断（可选：${VALID_LAYOUTS.join(', ')}）`,
    });
  }

  let title: string | undefined;
  let titleDepth: 1 | 2 | undefined;
  let subtitle: string | undefined;

  const leftBlocks: SlideBlock[] = [];
  let rightBlocks: SlideBlock[] | undefined;
  let inRightColumn = false;

  for (const node of contentNodes) {
    if (
      node.type === 'paragraph' &&
      mdastToString(node).trim() === COLUMN_BREAK_MARKER
    ) {
      inRightColumn = true;
      if (!rightBlocks) rightBlocks = [];
      continue;
    }

    const block = convertNodeToBlock(node);
    if (!block) continue;

    // Promote leading H1/H2 to slide title.
    if (
      !title &&
      !inRightColumn &&
      leftBlocks.length === 0 &&
      block.type === 'heading' &&
      (block.depth === 1 || block.depth === 2)
    ) {
      title = block.text;
      titleDepth = block.depth;
      continue;
    }

    if (inRightColumn) {
      rightBlocks!.push(block);
    } else {
      leftBlocks.push(block);
    }
  }

  const layout = inferLayout({
    explicitLayout: directives.explicitLayout,
    titleDepth,
    title,
    blocks: leftBlocks,
    rightBlocks,
  });

  // For cover / section slides, promote first short paragraph or subheading to subtitle.
  if (
    (layout === 'section' || layout === 'cover') &&
    leftBlocks.length > 0 &&
    (leftBlocks[0].type === 'paragraph' || leftBlocks[0].type === 'heading')
  ) {
    subtitle = leftBlocks[0].text;
    leftBlocks.shift();
  }

  const slide: Slide = {
    index,
    layout,
    explicitLayout: directives.explicitLayout,
    titleDepth,
    title,
    subtitle,
    blocks: leftBlocks,
    rightBlocks,
    notes: directives.notes.length > 0 ? directives.notes.join('\n\n') : undefined,
    warnings,
  };

  if (!slide.title && slide.blocks.length === 0 && !slide.rightBlocks?.length) {
    slide.warnings.push({
      slideIndex: index,
      code: 'EMPTY_SLIDE',
      message: '当前页为空白页，请检查是否有多余的 --- 分页符',
    });
  }

  return slide;
}

export function parseMarkdownToDeck(
  markdown: string,
  options?: { themeOverride?: string },
): Deck {
  const parsed = matter(markdown);
  const meta = parseMeta(parsed.data as Record<string, unknown>);
  const themeName = options?.themeOverride || meta.theme || DEFAULT_THEME_NAME;

  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .parse(parsed.content) as Root;

  const chunks = splitNodesIntoChunks(tree.children);
  const rawSlides = chunks.map((chunk, i) => buildSlideFromChunk(chunk, i + 1));

  const slides: Slide[] = [];

  const firstIsExplicitCover =
    rawSlides.length > 0 && rawSlides[0].explicitLayout === 'cover';

  if (meta.title && !firstIsExplicitCover) {
    const metaParts = [meta.author, meta.date].filter(Boolean);
    slides.push({
      index: 1,
      layout: 'cover',
      title: meta.title,
      subtitle: meta.subtitle,
      metaLine: metaParts.length > 0 ? metaParts.join('  |  ') : undefined,
      blocks: [],
      warnings: [],
    });
  }

  for (const s of rawSlides) {
    slides.push(s);
  }

  // Re-index slides sequentially (1-based) and keep warning slideIndex in sync.
  slides.forEach((slide, idx) => {
    const newIndex = idx + 1;
    slide.index = newIndex;
    for (const warning of slide.warnings) {
      warning.slideIndex = newIndex;
    }
  });

  return {
    meta,
    themeName,
    slides,
  };
}
