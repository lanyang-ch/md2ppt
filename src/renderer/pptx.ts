import fs from 'node:fs';
import path from 'node:path';
import PptxGenJSModule from 'pptxgenjs';

type PptxConstructor = typeof PptxGenJSModule.default;
type PptxInstance = InstanceType<PptxConstructor>;
type PptxSlide = ReturnType<PptxInstance['addSlide']>;
type PptxTextPropsOptions = NonNullable<Parameters<PptxSlide['addText']>[1]>;
type PptxTextProps = Exclude<Parameters<PptxSlide['addText']>[0], string>[number];
type PptxTableRow = Parameters<PptxSlide['addTable']>[0][number];

const PptxGenJS: PptxConstructor = (
  typeof PptxGenJSModule === 'function'
    ? PptxGenJSModule
    : PptxGenJSModule.default
) as unknown as PptxConstructor;
import { estimateListItemHeight } from '../layout/index.js';
import type {
  InlineRun,
  LaidOutDeck,
  LaidOutSlide,
  ListItemNode,
  MeasuredBlock,
  SlideWarning,
  Theme,
} from '../types.js';

export interface RenderOptions {
  baseDir?: string;
}

export interface RenderResult {
  buffer: Buffer;
  warnings: SlideWarning[];
}

function runsToTextProps(
  runs: InlineRun[],
  baseOpts: PptxTextPropsOptions,
  theme: Theme,
): PptxTextProps[] {
  return runs.map((run) => {
    const opts: PptxTextPropsOptions = {
      ...baseOpts,
      bold: run.bold ? true : baseOpts.bold,
      italic: run.italic ? true : baseOpts.italic,
      strike: run.strike ? true : baseOpts.strike,
    };

    if (run.code) {
      opts.fontFace = theme.fonts.mono;
      opts.color = theme.colors.accent;
      if (typeof baseOpts.fontSize === 'number') {
        opts.fontSize = Math.max(10, baseOpts.fontSize - 1.5);
      }
    }

    if (run.link) {
      opts.hyperlink = { url: run.link };
      opts.color = theme.colors.accent;
      opts.underline = { style: 'sng' };
    }

    return {
      text: run.text,
      options: opts,
    };
  });
}

interface FlattenedListRow {
  runs: InlineRun[];
  depth: number;
  marker: string;
  fontSize: number;
  estimatedHeight: number;
}

function flattenListRows(
  items: ListItemNode[],
  ordered: boolean,
  widthIn: number,
  theme: Theme,
  depth = 0,
): FlattenedListRow[] {
  const rows: FlattenedListRow[] = [];
  const fontSize = Math.max(12, theme.fontSize.bullet - depth * 1.5);
  const bulletGlyphs = ['●', '◦', '▪'];

  items.forEach((item, idx) => {
    const marker = ordered
      ? `${idx + 1}.`
      : bulletGlyphs[Math.min(depth, bulletGlyphs.length - 1)];

    rows.push({
      runs: item.runs.length > 0 ? item.runs : [{ text: '' }],
      depth,
      marker,
      fontSize,
      estimatedHeight: estimateListItemHeight(item, widthIn, fontSize, depth),
    });

    if (item.children && item.children.length > 0) {
      rows.push(
        ...flattenListRows(
          item.children,
          false,
          widthIn,
          theme,
          Math.min(depth + 1, 2),
        ),
      );
    }
  });

  return rows;
}

function renderListBlock(
  pptxSlide: PptxSlide,
  items: ListItemNode[],
  ordered: boolean,
  box: { x: number; y: number; w: number; h: number },
  theme: Theme,
): void {
  const rows = flattenListRows(items, ordered, box.w, theme);
  if (rows.length === 0) return;

  const rawTotal = rows.reduce((sum, r) => sum + r.estimatedHeight, 0);
  const scale = rawTotal > box.h ? box.h / rawTotal : 1;
  let cursorY = box.y;

  for (const row of rows) {
    const rowH = Math.max(0.28, row.estimatedHeight * scale);
    const indentX = row.depth * 0.34;
    const markerW = ordered ? 0.34 : 0.24;
    const textX = box.x + indentX + markerW;
    const textW = Math.max(1.2, box.w - indentX - markerW);
    const lineSpacing = 1.28;

    if (ordered) {
      pptxSlide.addText(row.marker, {
        x: box.x + indentX,
        y: cursorY,
        w: markerW,
        h: rowH,
        fontFace: theme.fonts.body,
        fontSize: row.fontSize,
        bold: true,
        color: row.depth === 0 ? theme.colors.accent : theme.colors.textMuted,
        valign: 'top',
        lineSpacingMultiple: lineSpacing,
        margin: 0,
      });
    } else {
      const firstLineCenterY =
        cursorY + ((row.fontSize * lineSpacing) / 72) * 0.77;
      const bulletStyle = theme.style.bulletStyle;

      if (bulletStyle === 'dash') {
        if (row.depth === 0) {
          const dashW = 0.135;
          const dashH = 0.032;
          pptxSlide.addShape('rect', {
            x: box.x + indentX + 0.015,
            y: firstLineCenterY - dashH / 2,
            w: dashW,
            h: dashH,
            fill: { color: theme.colors.accent },
            line: { type: 'none' },
          });
        } else if (row.depth === 1) {
          const dashW = 0.1;
          const dashH = 0.026;
          pptxSlide.addShape('rect', {
            x: box.x + indentX + 0.03,
            y: firstLineCenterY - dashH / 2,
            w: dashW,
            h: dashH,
            fill: { color: theme.colors.textMuted },
            line: { type: 'none' },
          });
        } else {
          const dotSize = 0.062;
          pptxSlide.addShape('ellipse', {
            x: box.x + indentX + 0.04,
            y: firstLineCenterY - dotSize / 2,
            w: dotSize,
            h: dotSize,
            fill: { color: theme.colors.textMuted },
            line: { type: 'none' },
          });
        }
      } else if (bulletStyle === 'square') {
        const sqSize = row.depth === 0 ? 0.088 : row.depth === 1 ? 0.076 : 0.064;
        const sqX = box.x + indentX + 0.03;
        const sqY = firstLineCenterY - sqSize / 2;

        if (row.depth === 0) {
          pptxSlide.addShape('rect', {
            x: sqX,
            y: sqY,
            w: sqSize,
            h: sqSize,
            fill: { color: theme.colors.accent },
            line: { type: 'none' },
          });
        } else if (row.depth === 1) {
          pptxSlide.addShape('rect', {
            x: sqX,
            y: sqY,
            w: sqSize,
            h: sqSize,
            fill: { type: 'none' },
            line: { color: theme.colors.textMuted, pt: 1.2 },
          });
        } else {
          pptxSlide.addShape('ellipse', {
            x: sqX,
            y: sqY,
            w: sqSize,
            h: sqSize,
            fill: { color: theme.colors.textMuted },
            line: { type: 'none' },
          });
        }
      } else {
        const dotSize = row.depth === 0 ? 0.092 : row.depth === 1 ? 0.078 : 0.07;
        const dotX = box.x + indentX + 0.03;
        const dotY = firstLineCenterY - dotSize / 2;

        if (row.depth === 0) {
          pptxSlide.addShape('ellipse', {
            x: dotX,
            y: dotY,
            w: dotSize,
            h: dotSize,
            fill: { color: theme.colors.accent },
            line: { type: 'none' },
          });
        } else if (row.depth === 1) {
          pptxSlide.addShape('ellipse', {
            x: dotX,
            y: dotY,
            w: dotSize,
            h: dotSize,
            fill: { type: 'none' },
            line: { color: theme.colors.textMuted, pt: 1.2 },
          });
        } else {
          pptxSlide.addShape('rect', {
            x: dotX,
            y: dotY,
            w: dotSize,
            h: dotSize,
            fill: { color: theme.colors.textMuted },
            line: { type: 'none' },
          });
        }
      }
    }

    pptxSlide.addText(
      runsToTextProps(
        row.runs,
        {
          fontFace: theme.fonts.body,
          fontSize: row.fontSize,
          color:
            row.depth === 0
              ? theme.colors.textPrimary
              : theme.colors.textSecondary,
          lineSpacingMultiple: lineSpacing,
        },
        theme,
      ),
      {
        x: textX,
        y: cursorY,
        w: textW,
        h: rowH,
        valign: 'top',
        margin: 0,
      },
    );

    cursorY += rowH;
  }
}

function addCardShape(
  pptxSlide: PptxSlide,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    radius: number;
    fillColor: string;
    borderColor?: string;
    borderPt?: number;
    dashType?: 'solid' | 'dash';
  },
): void {
  const line = opts.borderColor
    ? {
        color: opts.borderColor,
        pt: opts.borderPt ?? 0.75,
        ...(opts.dashType ? { dashType: opts.dashType } : {}),
      }
    : { type: 'none' as const };

  if (opts.radius <= 0) {
    pptxSlide.addShape('rect', {
      x: opts.x,
      y: opts.y,
      w: opts.w,
      h: opts.h,
      fill: { color: opts.fillColor },
      line,
    });
  } else {
    pptxSlide.addShape('roundRect', {
      x: opts.x,
      y: opts.y,
      w: opts.w,
      h: opts.h,
      rectRadius: opts.radius,
      fill: { color: opts.fillColor },
      line,
    });
  }
}

function renderCoverSlide(
  pptxSlide: PptxSlide,
  slide: LaidOutSlide,
  theme: Theme,
): void {
  const { colors, fonts, fontSize, canvas, style } = theme;
  pptxSlide.background = { color: colors.background };

  if (style.coverVariant === 'minimal-center') {
    // Editorial hairline border frame
    pptxSlide.addShape('rect', {
      x: 0.45,
      y: 0.45,
      w: canvas.width - 0.9,
      h: canvas.height - 0.9,
      fill: { type: 'none' },
      line: { color: colors.border, pt: 0.75 },
    });

    if (slide.title) {
      pptxSlide.addText(slide.title, {
        x: 1.4,
        y: 2.12,
        w: canvas.width - 2.8,
        h: 1.6,
        fontFace: fonts.heading,
        fontSize: fontSize.coverTitle,
        bold: true,
        color: colors.textPrimary,
        align: 'center',
        valign: 'top',
        lineSpacingMultiple: 1.18,
      });
    }

    if (slide.subtitle) {
      pptxSlide.addText(slide.subtitle, {
        x: 1.9,
        y: 3.9,
        w: canvas.width - 3.8,
        h: 0.95,
        fontFace: fonts.body,
        fontSize: fontSize.coverSubtitle,
        color: colors.textSecondary,
        align: 'center',
        valign: 'top',
        lineSpacingMultiple: 1.32,
      });
    }

    // Subtle divider above metadata
    pptxSlide.addShape('rect', {
      x: canvas.width / 2 - 1.25,
      y: 5.2,
      w: 2.5,
      h: 0.015,
      fill: { color: colors.border },
      line: { type: 'none' },
    });

    if (slide.metaLine) {
      pptxSlide.addText(slide.metaLine, {
        x: 1.9,
        y: 5.5,
        w: canvas.width - 3.8,
        h: 0.45,
        fontFace: fonts.body,
        fontSize: 13.5,
        color: colors.textMuted,
        align: 'center',
        valign: 'middle',
      });
    }
    return;
  }

  if (style.coverVariant === 'band-bottom') {
    if (slide.title) {
      pptxSlide.addText(slide.title, {
        x: 0.95,
        y: 1.9,
        w: 11.2,
        h: 1.55,
        fontFace: fonts.heading,
        fontSize: fontSize.coverTitle,
        bold: true,
        color: colors.textPrimary,
        valign: 'top',
        lineSpacingMultiple: 1.15,
      });
    }

    if (slide.subtitle) {
      pptxSlide.addText(slide.subtitle, {
        x: 0.95,
        y: 3.55,
        w: 10.6,
        h: 0.95,
        fontFace: fonts.body,
        fontSize: fontSize.coverSubtitle,
        color: colors.textSecondary,
        valign: 'top',
        lineSpacingMultiple: 1.3,
      });
    }

    // Bottom deep band carrying metadata
    pptxSlide.addShape('rect', {
      x: 0,
      y: 5.68,
      w: canvas.width,
      h: canvas.height - 5.68,
      fill: { color: colors.tableHeaderBg },
      line: { type: 'none' },
    });

    if (slide.metaLine) {
      pptxSlide.addText(slide.metaLine, {
        x: 0.95,
        y: 6.3,
        w: 11.2,
        h: 0.48,
        fontFace: fonts.body,
        fontSize: 14,
        color: colors.tableHeaderText,
        valign: 'middle',
      });
    }
    return;
  }

  // Clean full-canvas left-aligned cover (no empty decorative boxes or edge bars)
  if (slide.title) {
    pptxSlide.addText(slide.title, {
      x: 0.95,
      y: 2.15,
      w: 11.2,
      h: 1.55,
      fontFace: fonts.heading,
      fontSize: fontSize.coverTitle,
      bold: true,
      color: colors.textPrimary,
      valign: 'top',
      lineSpacingMultiple: 1.15,
    });
  }

  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 0.95,
      y: 3.78,
      w: 10.8,
      h: 0.95,
      fontFace: fonts.body,
      fontSize: fontSize.coverSubtitle,
      color: colors.textSecondary,
      valign: 'top',
      lineSpacingMultiple: 1.3,
    });
  }

  if (slide.metaLine) {
    pptxSlide.addText(slide.metaLine, {
      x: 0.95,
      y: 5.8,
      w: 10.8,
      h: 0.45,
      fontFace: fonts.body,
      fontSize: 13.5,
      color: colors.textMuted,
      valign: 'middle',
    });
  }
}

function renderSectionSlide(
  pptxSlide: PptxSlide,
  slide: LaidOutSlide,
  theme: Theme,
  totalSlides: number,
  deckFooter?: string,
): void {
  const { colors, fonts, fontSize, canvas, style } = theme;
  pptxSlide.background = { color: colors.surfaceAlt };

  if (style.coverVariant === 'minimal-center') {
    pptxSlide.addShape('rect', {
      x: 0.45,
      y: 0.45,
      w: canvas.width - 0.9,
      h: canvas.height - 1.15,
      fill: { type: 'none' },
      line: { color: colors.border, pt: 0.75 },
    });

    if (slide.title) {
      pptxSlide.addText(slide.title, {
        x: 1.4,
        y: 2.75,
        w: canvas.width - 2.8,
        h: 1.35,
        fontFace: fonts.heading,
        fontSize: fontSize.sectionTitle,
        bold: true,
        color: colors.textPrimary,
        align: 'center',
        valign: 'top',
      });
    }

    if (slide.subtitle) {
      pptxSlide.addText(slide.subtitle, {
        x: 2.0,
        y: 4.2,
        w: canvas.width - 4.0,
        h: 0.9,
        fontFace: fonts.body,
        fontSize: 18,
        color: colors.textSecondary,
        align: 'center',
        valign: 'top',
        lineSpacingMultiple: 1.35,
      });
    }

    renderFooter(pptxSlide, slide.index, totalSlides, theme, deckFooter);
    return;
  }

  if (slide.title) {
    pptxSlide.addText(slide.title, {
      x: 1.0,
      y: 2.8,
      w: 11.2,
      h: 1.35,
      fontFace: fonts.heading,
      fontSize: fontSize.sectionTitle,
      bold: true,
      color: colors.textPrimary,
      valign: 'top',
    });
  }

  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 1.0,
      y: 4.25,
      w: 10.8,
      h: 0.9,
      fontFace: fonts.body,
      fontSize: 18,
      color: colors.textSecondary,
      valign: 'top',
      lineSpacingMultiple: 1.35,
    });
  }

  renderFooter(pptxSlide, slide.index, totalSlides, theme, deckFooter);
}

function renderHeader(
  pptxSlide: PptxSlide,
  slide: LaidOutSlide,
  theme: Theme,
): void {
  const { colors, fonts, fontSize, canvas } = theme;

  if (slide.title) {
    pptxSlide.addText(slide.title, {
      x: canvas.marginX,
      y: canvas.headerTop,
      w: canvas.width - canvas.marginX * 2,
      h: 0.72,
      fontFace: fonts.heading,
      fontSize: fontSize.slideTitle,
      bold: true,
      color: colors.textPrimary,
      valign: 'middle',
      margin: 0,
    });
  }
}

function renderFooter(
  pptxSlide: PptxSlide,
  slideIndex: number,
  totalSlides: number,
  theme: Theme,
  deckFooter?: string,
): void {
  const { colors, fonts, fontSize, canvas } = theme;

  if (deckFooter) {
    pptxSlide.addText(deckFooter, {
      x: canvas.marginX,
      y: canvas.footerY,
      w: 8.5,
      h: 0.3,
      fontFace: fonts.body,
      fontSize: fontSize.footer,
      color: colors.textMuted,
      valign: 'middle',
      margin: 0,
    });
  }

  pptxSlide.addText(`${slideIndex} / ${totalSlides}`, {
    x: canvas.width - canvas.marginX - 1.5,
    y: canvas.footerY,
    w: 1.5,
    h: 0.3,
    fontFace: fonts.body,
    fontSize: fontSize.footer,
    color: colors.textMuted,
    align: 'right',
    valign: 'middle',
    margin: 0,
  });
}

function renderMeasuredBlock(
  pptxSlide: PptxSlide,
  measured: MeasuredBlock,
  slideIndex: number,
  theme: Theme,
  warnings: SlideWarning[],
  baseDir?: string,
): void {
  const { block, box } = measured;
  const { colors, fonts, fontSize } = theme;

  switch (block.type) {
    case 'heading': {
      const size = block.depth <= 3 ? fontSize.h3 : fontSize.body;
      pptxSlide.addText(
        runsToTextProps(
          block.runs,
          {
            fontFace: fonts.heading,
            fontSize: size,
            bold: true,
            color: colors.accent,
          },
          theme,
        ),
        {
          x: box.x,
          y: box.y,
          w: box.w,
          h: box.h,
          valign: 'top',
          margin: 0,
        },
      );
      break;
    }

    case 'paragraph': {
      pptxSlide.addText(
        runsToTextProps(
          block.runs,
          {
            fontFace: fonts.body,
            fontSize: fontSize.body,
            color: colors.textPrimary,
            lineSpacingMultiple: 1.35,
          },
          theme,
        ),
        {
          x: box.x,
          y: box.y,
          w: box.w,
          h: box.h,
          valign: 'top',
          margin: 0,
        },
      );
      break;
    }

    case 'list': {
      renderListBlock(pptxSlide, block.items, block.ordered, box, theme);
      break;
    }

    case 'table': {
      const colCount = Math.max(block.headers.length, 1);
      const colW = Array.from({ length: colCount }, () => box.w / colCount);
      const tableRows: PptxTableRow[] = [];

      if (block.headers.length > 0) {
        tableRows.push(
          block.headers.map((header, cIdx) => ({
            text: header,
            options: {
              bold: true,
              fontFace: fonts.heading,
              fontSize: fontSize.tableHeader,
              color: colors.tableHeaderText,
              fill: { color: colors.tableHeaderBg },
              align: block.alignments?.[cIdx] ?? 'left',
              valign: 'middle',
              margin: [6, 10, 6, 10],
            },
          })),
        );
      }

      block.rows.forEach((row, rIdx) => {
        const bg = rIdx % 2 === 1 ? colors.tableRowAltBg : colors.surface;
        tableRows.push(
          row.map((cell, cIdx) => ({
            text: cell,
            options: {
              fontFace: fonts.body,
              fontSize: fontSize.tableCell,
              color: colors.textPrimary,
              fill: { color: bg },
              align: block.alignments?.[cIdx] ?? 'left',
              valign: 'middle',
              margin: [5, 10, 5, 10],
            },
          })),
        );
      });

      pptxSlide.addTable(tableRows, {
        x: box.x,
        y: box.y,
        w: box.w,
        colW,
        border: { type: 'solid', pt: 0.75, color: colors.border },
        autoPage: false,
      });
      break;
    }

    case 'code': {
      const headerH = 0.36;
      const codeRadius = Math.min(theme.style.cardRadius, 0.06);
      // Card background
      addCardShape(pptxSlide, {
        x: box.x,
        y: box.y,
        w: box.w,
        h: box.h,
        radius: codeRadius,
        fillColor: colors.codeBg,
        borderColor: colors.border,
        borderPt: 0.5,
      });

      // Top code header bar (slightly inset so corners stay flush inside cardRadius)
      const headerInset = codeRadius > 0 ? 0.04 : 0.015;
      pptxSlide.addShape('rect', {
        x: box.x + headerInset,
        y: box.y + 0.02,
        w: box.w - headerInset * 2,
        h: headerH,
        fill: { color: colors.codeHeaderBg },
        line: { type: 'none' },
      });

      // Language badge
      pptxSlide.addText((block.lang || 'code').toUpperCase(), {
        x: box.x + 0.2,
        y: box.y + 0.04,
        w: 3.0,
        h: headerH - 0.04,
        fontFace: fonts.mono,
        fontSize: 10.5,
        bold: true,
        color: colors.codeLabel,
        valign: 'middle',
        margin: 0,
      });

      // Editable monospace code content
      pptxSlide.addText(block.value, {
        x: box.x + 0.22,
        y: box.y + headerH + 0.14,
        w: box.w - 0.44,
        h: Math.max(0.4, box.h - headerH - 0.28),
        fontFace: fonts.mono,
        fontSize: fontSize.code,
        color: colors.codeText,
        valign: 'top',
        lineSpacingMultiple: 1.32,
        margin: 0,
      });
      break;
    }

    case 'quote': {
      // Clean soft quote card without heavy left accent stripe
      addCardShape(pptxSlide, {
        x: box.x,
        y: box.y,
        w: box.w,
        h: box.h,
        radius: Math.min(theme.style.cardRadius, 0.08),
        fillColor: colors.quoteBg,
      });

      pptxSlide.addText(
        runsToTextProps(
          block.runs,
          {
            fontFace: fonts.body,
            fontSize: fontSize.quote,
            italic: true,
            color: colors.textSecondary,
            lineSpacingMultiple: 1.35,
          },
          theme,
        ),
        {
          x: box.x + 0.22,
          y: box.y + 0.1,
          w: box.w - 0.44,
          h: Math.max(0.4, box.h - 0.2),
          valign: 'middle',
          margin: 0,
        },
      );
      break;
    }

    case 'image': {
      const isRemote = /^https?:\/\//i.test(block.url);
      const resolvedPath =
        !isRemote && baseDir
          ? path.resolve(baseDir, block.url)
          : !isRemote
            ? path.resolve(block.url)
            : '';

      if (!isRemote && resolvedPath && fs.existsSync(resolvedPath)) {
        pptxSlide.addImage({
          path: resolvedPath,
          x: box.x,
          y: box.y,
          w: box.w,
          h: box.h,
          sizing: { type: 'contain', w: box.w, h: box.h },
        });
      } else {
        warnings.push({
          slideIndex,
          code: 'MISSING_IMAGE',
          message: isRemote
            ? `第 ${slideIndex} 页图片 "${block.url}" 为远程链接，阶段一离线模式不拉取外网图片，已用占位框替代`
            : `第 ${slideIndex} 页图片未找到：${block.url}，已用占位框替代`,
        });

        addCardShape(pptxSlide, {
          x: box.x,
          y: box.y,
          w: box.w,
          h: box.h,
          radius: theme.style.cardRadius,
          fillColor: colors.surfaceAlt,
          borderColor: colors.border,
          borderPt: 1,
          dashType: 'dash',
        });

        pptxSlide.addText(`[图片占位] ${block.alt || block.url}`, {
          x: box.x + 0.2,
          y: box.y + 0.2,
          w: box.w - 0.4,
          h: box.h - 0.4,
          fontFace: fonts.body,
          fontSize: 14,
          color: colors.textMuted,
          align: 'center',
          valign: 'middle',
        });
      }
      break;
    }
  }
}

export async function renderDeckToPptxBuffer(
  deck: LaidOutDeck,
  theme: Theme,
  options?: RenderOptions,
): Promise<RenderResult> {
  const pptx = new PptxGenJS();

  pptx.defineLayout({
    name: 'MD2PPT_16_9',
    width: theme.canvas.width,
    height: theme.canvas.height,
  });
  pptx.layout = 'MD2PPT_16_9';

  if (deck.meta.title) pptx.title = deck.meta.title;
  if (deck.meta.author) pptx.author = deck.meta.author;
  if (deck.meta.subtitle) pptx.subject = deck.meta.subtitle;

  const warnings: SlideWarning[] = [];
  const totalSlides = deck.slides.length;
  const deckFooter = deck.meta.footer ?? deck.meta.title;

  for (const slide of deck.slides) {
    warnings.push(...slide.warnings);
    const pptxSlide = pptx.addSlide();

    if (slide.notes) {
      pptxSlide.addNotes(slide.notes);
    }

    if (slide.layout === 'cover') {
      renderCoverSlide(pptxSlide, slide, theme);
      continue;
    }

    if (slide.layout === 'section') {
      renderSectionSlide(pptxSlide, slide, theme, totalSlides, deckFooter);
      continue;
    }

    pptxSlide.background = { color: theme.colors.background };
    renderHeader(pptxSlide, slide, theme);

    if (slide.layout === 'two-col') {
      const { canvas, colors } = theme;
      const contentWidth = canvas.width - canvas.marginX * 2;
      const colWidth = (contentWidth - canvas.columnGap) / 2;
      const cardY = (slide.title ? canvas.contentTop : 0.75) - 0.04;
      const cardH = canvas.contentBottom - cardY + 0.04;

      // Left & right elevated cards
      addCardShape(pptxSlide, {
        x: canvas.marginX,
        y: cardY,
        w: colWidth,
        h: cardH,
        radius: theme.style.cardRadius,
        fillColor: colors.surface,
        borderColor: colors.border,
        borderPt: 0.75,
      });

      addCardShape(pptxSlide, {
        x: canvas.marginX + colWidth + canvas.columnGap,
        y: cardY,
        w: colWidth,
        h: cardH,
        radius: theme.style.cardRadius,
        fillColor: colors.surface,
        borderColor: colors.border,
        borderPt: 0.75,
      });

      for (const measured of slide.placedBlocks) {
        renderMeasuredBlock(
          pptxSlide,
          measured,
          slide.index,
          theme,
          warnings,
          options?.baseDir,
        );
      }

      for (const measured of slide.placedRightBlocks ?? []) {
        renderMeasuredBlock(
          pptxSlide,
          measured,
          slide.index,
          theme,
          warnings,
          options?.baseDir,
        );
      }
    } else {
      for (const measured of slide.placedBlocks) {
        renderMeasuredBlock(
          pptxSlide,
          measured,
          slide.index,
          theme,
          warnings,
          options?.baseDir,
        );
      }
    }

    renderFooter(pptxSlide, slide.index, totalSlides, theme, deckFooter);
  }

  const output = await pptx.write({ outputType: 'nodebuffer' });
  const buffer = Buffer.isBuffer(output)
    ? output
    : Buffer.from(output as Uint8Array);

  return { buffer, warnings };
}
