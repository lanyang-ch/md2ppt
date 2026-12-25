import type { Theme } from '../../types.js';
import { DEFAULT_CANVAS, DEFAULT_FONT_SIZES } from '../base.js';

export const editorialWarmTheme: Theme = {
  name: 'editorial-warm',
  label: '暖纸编辑风',
  description: '暖米白纸底配陶土红与居中留白骨架，适合自媒体分享、复盘与叙事演讲',
  colors: {
    background: 'FAF6F0',
    surface: 'FFFFFF',
    surfaceAlt: 'F3ECE2',
    accent: 'A93F22',
    accentSoft: 'F4E3D7',
    textPrimary: '1F1B18',
    textSecondary: '4E453E',
    textMuted: '7D7166',
    border: 'DDD2C4',
    codeBg: '231F1C',
    codeHeaderBg: '332D28',
    codeText: 'F5EFE6',
    codeLabel: 'F3B68F',
    tableHeaderBg: '2B241F',
    tableHeaderText: 'FAF6F0',
    tableRowAltBg: 'F5EFE7',
    quoteBg: 'F6EDE3',
  },
  fonts: {
    heading: 'Songti SC',
    body: 'PingFang SC',
    mono: 'Menlo',
  },
  fontSize: DEFAULT_FONT_SIZES,
  canvas: DEFAULT_CANVAS,
  style: {
    coverVariant: 'minimal-center',
    headerVariant: 'clean-minimal',
    cardRadius: 0.05,
    bulletStyle: 'dash',
  },
};
