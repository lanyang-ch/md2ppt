import type {
  LaidOutDeck,
  LaidOutSlide,
  ListItemNode,
  MeasuredBlock,
  Slide,
  SlideBlock,
  SlideWarning,
  Theme,
  Deck,
} from '../types.js';

const BLOCK_GAP = 0.2;

/**
 * Estimate visual character width in em-units (CJK ~ 1.0, ASCII ~ 0.56).
 */
export function estimateVisualUnits(text: string): number {
  let units = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (
      (code >= 0x2e80 && code <= 0x9fff) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xff00 && code <= 0xffef) ||
      (code >= 0x3000 && code <= 0x303f)
    ) {
      units += 1.05;
    } else if (code >= 0x1f300) {
      units += 1.15;
    } else {
      units += 0.56;
    }
  }
  return units;
}

export function estimateWrappedLines(
  text: string,
  widthIn: number,
  fontSizePt: number,
): number {
  const usableWidthPt = Math.max(widthIn * 72 - 14, fontSizePt * 4);
  const unitsPerLine = Math.max(usableWidthPt / fontSizePt, 4);

  const paragraphs = text.split('\n');
  let lines = 0;
  for (const p of paragraphs) {
    const units = estimateVisualUnits(p);
    lines += Math.max(1, Math.ceil(units / unitsPerLine));
  }
  return Math.max(1, lines);
}

export function estimateListItemHeight(
  item: ListItemNode,
  widthIn: number,
  fontSizePt: number,
  depth = 0,
): number {
  const indentIn = depth * 0.34 + 0.28;
  const effectiveWidth = Math.max(widthIn - indentIn, 1.5);
  const lineHeightIn = (fontSizePt * 1.5) / 72;
  const text = item.runs.map((r) => r.text).join('');
  const lines = estimateWrappedLines(text, effectiveWidth, fontSizePt);
  return Math.max(0.32, lines * lineHeightIn + 0.11);
}

function estimateListHeight(
  items: ListItemNode[],
  widthIn: number,
  fontSizePt: number,
  depth = 0,
): number {
  let total = 0;

  for (const item of items) {
    total += estimateListItemHeight(item, widthIn, fontSizePt, depth);
    if (item.children && item.children.length > 0) {
      total += estimateListHeight(
        item.children,
        widthIn,
        Math.max(fontSizePt - 1.5, 12),
        depth + 1,
      );
    }
  }

  return total;
}

export function estimateBlockHeight(
  block: SlideBlock,
  widthIn: number,
  theme: Theme,
): number {
  const fs = theme.fontSize;

  switch (block.type) {
    case 'heading': {
      const size = block.depth <= 3 ? fs.h3 : fs.body;
      const lines = estimateWrappedLines(block.text, widthIn, size);
      return lines * ((size * 1.35) / 72) + 0.08;
    }
    case 'paragraph': {
      const lines = estimateWrappedLines(block.text, widthIn, fs.body);
      return lines * ((fs.body * 1.45) / 72) + 0.08;
    }
    case 'list':
      return Math.max(0.45, estimateListHeight(block.items, widthIn, fs.bullet));
    case 'table': {
      const colCount = Math.max(block.headers.length, 1);
      const colWidth = widthIn / colCount;
      let total = 0.46; // header row
      for (const row of block.rows) {
        let maxLines = 1;
        for (const cell of row) {
          maxLines = Math.max(
            maxLines,
            estimateWrappedLines(cell, Math.max(colWidth - 0.12, 0.8), fs.tableCell),
          );
        }
        total += Math.max(0.4, maxLines * ((fs.tableCell * 1.35) / 72) + 0.14);
      }
      return total;
    }
    case 'code': {
      const lines = block.value.split('\n').length;
      const lineH = (fs.code * 1.58) / 72;
      const headerH = 0.36;
      const padY = 0.44;
      return Math.max(1.05, headerH + padY + lines * lineH);
    }
    case 'quote': {
      const lines = estimateWrappedLines(block.text, Math.max(widthIn - 0.45, 2), fs.quote);
      return Math.max(0.65, lines * ((fs.quote * 1.45) / 72) + 0.26);
    }
    case 'image':
      return 3.0;
  }
}

function placeColumnBlocks(
  blocks: SlideBlock[],
  x: number,
  startY: number,
  width: number,
  maxHeight: number,
  theme: Theme,
): { placed: MeasuredBlock[]; totalHeight: number } {
  const rawHeights = blocks.map((b) => estimateBlockHeight(b, width, theme));
  const rawTotal =
    rawHeights.reduce((sum, h) => sum + h, 0) +
    Math.max(0, blocks.length - 1) * BLOCK_GAP;

  // Slightly compress spacing & boxes only if minor overflow (<= 18%), still report original rawTotal for warnings.
  const scale =
    rawTotal > maxHeight && rawTotal <= maxHeight * 1.18
      ? maxHeight / rawTotal
      : 1;

  const placed: MeasuredBlock[] = [];
  let cursorY = startY;

  for (let i = 0; i < blocks.length; i++) {
    const h = Math.min(rawHeights[i] * scale, Math.max(0.4, maxHeight - (cursorY - startY)));
    placed.push({
      block: blocks[i],
      box: {
        x,
        y: cursorY,
        w: width,
        h,
      },
    });
    cursorY += h + BLOCK_GAP * scale;
  }

  return { placed, totalHeight: rawTotal };
}

export function layoutSlide(slide: Slide, theme: Theme): LaidOutSlide {
  const { canvas } = theme;
  const contentWidth = canvas.width - canvas.marginX * 2;
  const contentTop = slide.title ? canvas.contentTop : 0.75;
  const availableHeight = Math.max(1.0, canvas.contentBottom - contentTop);
  const warnings: SlideWarning[] = [...slide.warnings];

  if (slide.layout === 'cover' || slide.layout === 'section') {
    return {
      ...slide,
      warnings,
      placedBlocks: [],
      estimatedHeight: 0,
      availableHeight,
    };
  }

  if (slide.layout === 'two-col') {
    const colWidth = (contentWidth - canvas.columnGap) / 2;
    const cardPadX = 0.24;
    const cardPadTop = 0.16;
    const innerWidth = colWidth - cardPadX * 2;
    const innerTop = contentTop + cardPadTop;
    const innerMaxHeight = Math.max(1.0, availableHeight - cardPadTop * 2);

    const leftX = canvas.marginX + cardPadX;
    const rightX = canvas.marginX + colWidth + canvas.columnGap + cardPadX;

    const leftRes = placeColumnBlocks(
      slide.blocks,
      leftX,
      innerTop,
      innerWidth,
      innerMaxHeight,
      theme,
    );

    const rightBlocks = slide.rightBlocks ?? [];
    const rightRes = placeColumnBlocks(
      rightBlocks,
      rightX,
      innerTop,
      innerWidth,
      innerMaxHeight,
      theme,
    );

    if (leftRes.totalHeight > innerMaxHeight) {
      warnings.push({
        slideIndex: slide.index,
        code: 'OVERFLOW',
        message: `第 ${slide.index} 页左栏内容预计高度 ${leftRes.totalHeight.toFixed(2)} in，超出安全区 ${innerMaxHeight.toFixed(2)} in，建议精简要点或拆页`,
      });
    }

    if (rightRes.totalHeight > innerMaxHeight) {
      warnings.push({
        slideIndex: slide.index,
        code: 'OVERFLOW',
        message: `第 ${slide.index} 页右栏内容预计高度 ${rightRes.totalHeight.toFixed(2)} in，超出安全区 ${innerMaxHeight.toFixed(2)} in，建议精简要点或拆页`,
      });
    }

    return {
      ...slide,
      warnings,
      placedBlocks: leftRes.placed,
      placedRightBlocks: rightRes.placed,
      estimatedHeight: Math.max(leftRes.totalHeight, rightRes.totalHeight),
      availableHeight: innerMaxHeight,
    };
  }

  // Single-column layouts: content, table, code
  const res = placeColumnBlocks(
    slide.blocks,
    canvas.marginX,
    contentTop,
    contentWidth,
    availableHeight,
    theme,
  );

  if (res.totalHeight > availableHeight) {
    warnings.push({
      slideIndex: slide.index,
      code: 'OVERFLOW',
      message: `第 ${slide.index} 页（${slide.title ?? slide.layout}）预计高度 ${res.totalHeight.toFixed(2)} in，超出安全区 ${availableHeight.toFixed(2)} in，建议精简内容或用 --- 拆分`,
    });
  }

  return {
    ...slide,
    warnings,
    placedBlocks: res.placed,
    estimatedHeight: res.totalHeight,
    availableHeight,
  };
}

export function layoutDeck(deck: Deck, theme: Theme): LaidOutDeck {
  return {
    meta: deck.meta,
    themeName: theme.name,
    slides: deck.slides.map((slide) => layoutSlide(slide, theme)),
  };
}
