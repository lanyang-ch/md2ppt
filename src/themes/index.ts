import type { CanvasMetrics, Theme, ThemeFontSizes } from '../types.js';

export const DEFAULT_THEME_NAME = 'minimal-light';

const DEFAULT_CANVAS: CanvasMetrics = {
  width: 13.333,
  height: 7.5,
  marginX: 0.75,
  headerTop: 0.5,
  contentTop: 1.7,
  contentBottom: 6.72,
  footerY: 7.0,
  columnGap: 0.45,
};

const DEFAULT_FONT_SIZES: ThemeFontSizes = {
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

const DEFAULT_FONTS = {
  heading: 'PingFang SC',
  body: 'PingFang SC',
  mono: 'Menlo',
};

export const THEMES: Record<string, Theme> = {
  'minimal-light': {
    name: 'minimal-light',
    label: '极简亮色',
    description: '高对比浅灰白底配电光靛蓝强调色，适合商务汇报、技术分享与日常演示',
    colors: {
      background: 'F8FAFC',
      surface: 'FFFFFF',
      surfaceAlt: 'F1F5F9',
      accent: '2563EB',
      accentSoft: 'DBEAFE',
      textPrimary: '0F172A',
      textSecondary: '334155',
      textMuted: '64748B',
      border: 'CBD5E1',
      codeBg: '0F172A',
      codeHeaderBg: '1E293B',
      codeText: 'E2E8F0',
      codeLabel: '93C5FD',
      tableHeaderBg: '1E293B',
      tableHeaderText: 'FFFFFF',
      tableRowAltBg: 'F1F5F9',
      quoteBg: 'EFF6FF',
    },
    fonts: DEFAULT_FONTS,
    fontSize: DEFAULT_FONT_SIZES,
    canvas: DEFAULT_CANVAS,
  },
  'tech-dark': {
    name: 'tech-dark',
    label: '科技深色',
    description: '深邃午夜蓝底配冰川青高亮，适合开发者大会、架构评审与代码演示',
    colors: {
      background: '0B1120',
      surface: '111C33',
      surfaceAlt: '162442',
      accent: '38BDF8',
      accentSoft: '0C2D48',
      textPrimary: 'F8FAFC',
      textSecondary: 'CBD5E1',
      textMuted: '94A3B8',
      border: '243554',
      codeBg: '060B16',
      codeHeaderBg: '13203B',
      codeText: 'E2E8F0',
      codeLabel: '38BDF8',
      tableHeaderBg: '1D4ED8',
      tableHeaderText: 'F8FAFC',
      tableRowAltBg: '13203B',
      quoteBg: '0F2540',
    },
    fonts: DEFAULT_FONTS,
    fontSize: DEFAULT_FONT_SIZES,
    canvas: DEFAULT_CANVAS,
  },
};

export function listThemes(): Theme[] {
  return Object.values(THEMES);
}

export function resolveTheme(name?: string): Theme {
  const key = (name ?? DEFAULT_THEME_NAME).trim().toLowerCase();
  const theme = THEMES[key];
  if (!theme) {
    const supported = Object.keys(THEMES).join(', ');
    throw new Error(`未知主题 "${name}"，当前内置主题：${supported}`);
  }
  return theme;
}
