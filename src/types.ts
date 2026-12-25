export type SlideLayoutType =
  | 'cover'
  | 'section'
  | 'content'
  | 'two-col'
  | 'table'
  | 'code';

export const VALID_LAYOUTS: readonly SlideLayoutType[] = [
  'cover',
  'section',
  'content',
  'two-col',
  'table',
  'code',
] as const;

export interface InlineRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  strike?: boolean;
  link?: string;
}

export interface ListItemNode {
  runs: InlineRun[];
  children?: ListItemNode[];
}

export type SlideBlock =
  | {
      type: 'heading';
      depth: 1 | 2 | 3 | 4 | 5 | 6;
      text: string;
      runs: InlineRun[];
    }
  | {
      type: 'paragraph';
      text: string;
      runs: InlineRun[];
    }
  | {
      type: 'list';
      ordered: boolean;
      items: ListItemNode[];
    }
  | {
      type: 'table';
      headers: string[];
      rows: string[][];
      alignments?: Array<'left' | 'center' | 'right' | null>;
    }
  | {
      type: 'code';
      lang?: string;
      value: string;
    }
  | {
      type: 'quote';
      text: string;
      runs: InlineRun[];
    }
  | {
      type: 'image';
      url: string;
      alt?: string;
    };

export type WarningCode =
  | 'OVERFLOW'
  | 'EMPTY_SLIDE'
  | 'INVALID_LAYOUT'
  | 'MISSING_IMAGE';

export interface SlideWarning {
  slideIndex: number;
  code: WarningCode;
  message: string;
}

export interface Slide {
  index: number;
  layout: SlideLayoutType;
  explicitLayout?: SlideLayoutType;
  titleDepth?: 1 | 2;
  title?: string;
  subtitle?: string;
  metaLine?: string;
  blocks: SlideBlock[];
  rightBlocks?: SlideBlock[];
  notes?: string;
  warnings: SlideWarning[];
}

export interface DeckMeta {
  title?: string;
  subtitle?: string;
  author?: string;
  date?: string;
  theme?: string;
  footer?: string;
}

export interface Deck {
  meta: DeckMeta;
  themeName: string;
  slides: Slide[];
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MeasuredBlock {
  block: SlideBlock;
  box: Box;
}

export interface LaidOutSlide extends Slide {
  placedBlocks: MeasuredBlock[];
  placedRightBlocks?: MeasuredBlock[];
  estimatedHeight: number;
  availableHeight: number;
}

export interface LaidOutDeck {
  meta: DeckMeta;
  themeName: string;
  slides: LaidOutSlide[];
}

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  accent: string;
  accentSoft: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  codeBg: string;
  codeHeaderBg: string;
  codeText: string;
  codeLabel: string;
  tableHeaderBg: string;
  tableHeaderText: string;
  tableRowAltBg: string;
  quoteBg: string;
}

export interface ThemeFonts {
  heading: string;
  body: string;
  mono: string;
}

export interface ThemeFontSizes {
  coverTitle: number;
  coverSubtitle: number;
  sectionTitle: number;
  slideTitle: number;
  h3: number;
  body: number;
  bullet: number;
  code: number;
  tableHeader: number;
  tableCell: number;
  quote: number;
  footer: number;
}

export interface CanvasMetrics {
  width: number;
  height: number;
  marginX: number;
  headerTop: number;
  contentTop: number;
  contentBottom: number;
  footerY: number;
  columnGap: number;
}

export type CoverVariant =
  | 'split-panel'
  | 'minimal-center'
  | 'band-bottom'
  | 'frame-editorial';

export type HeaderVariant = 'underline-accent' | 'top-bar' | 'clean-minimal';

export type BulletStyle = 'dot' | 'square' | 'dash';

export interface ThemeStyle {
  coverVariant: CoverVariant;
  headerVariant: HeaderVariant;
  cardRadius: number;
  bulletStyle: BulletStyle;
}

export interface Theme {
  name: string;
  label: string;
  description: string;
  colors: ThemeColors;
  fonts: ThemeFonts;
  fontSize: ThemeFontSizes;
  canvas: CanvasMetrics;
  style: ThemeStyle;
}
