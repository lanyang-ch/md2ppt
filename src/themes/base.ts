import type {
  CanvasMetrics,
  ThemeFontSizes,
  ThemeFonts,
  ThemeStyle,
} from '../types.js';

export const DEFAULT_CANVAS: CanvasMetrics = {
  width: 13.333,
  height: 7.5,
  marginX: 0.75,
  headerTop: 0.5,
  contentTop: 1.7,
  contentBottom: 6.72,
  footerY: 7.0,
  columnGap: 0.45,
};

export const DEFAULT_FONT_SIZES: ThemeFontSizes = {
  coverTitle: 40,
  coverSubtitle: 18.5,
  sectionTitle: 36,
  slideTitle: 26,
  h3: 19,
  body: 17,
  bullet: 16.5,
  code: 12.5,
  tableHeader: 14,
  tableCell: 13.5,
  quote: 16,
  footer: 10.5,
};

export const DEFAULT_FONTS: ThemeFonts = {
  heading: 'PingFang SC',
  body: 'PingFang SC',
  mono: 'Menlo',
};

export const DEFAULT_STYLE: ThemeStyle = {
  coverVariant: 'split-panel',
  headerVariant: 'underline-accent',
  cardRadius: 0.08,
  bulletStyle: 'dot',
};
