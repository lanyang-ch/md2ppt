import type { Theme } from '../../types.js';
import { DEFAULT_CANVAS, DEFAULT_FONTS, DEFAULT_FONT_SIZES } from '../base.js';

export const forestZenTheme: Theme = {
  name: 'forest-zen',
  label: '森系清雅',
  description: '淡雾绿白底配松墨绿与柔和圆角卡片，适合知识管理、科普与理念宣讲',
  colors: {
    background: 'F4F8F5',
    surface: 'FFFFFF',
    surfaceAlt: 'E7F0EA',
    accent: '1F6F50',
    accentSoft: 'D7EBE0',
    textPrimary: '132A22',
    textSecondary: '355247',
    textMuted: '5F7A6F',
    border: 'C8DDD0',
    codeBg: '10231C',
    codeHeaderBg: '1A352B',
    codeText: 'E5F3EC',
    codeLabel: '6EE7B7',
    tableHeaderBg: '1B4D3E',
    tableHeaderText: 'F4F8F5',
    tableRowAltBg: 'EEF5F0',
    quoteBg: 'E8F3EC',
  },
  fonts: DEFAULT_FONTS,
  fontSize: DEFAULT_FONT_SIZES,
  canvas: DEFAULT_CANVAS,
  style: {
    coverVariant: 'frame-editorial',
    headerVariant: 'clean-minimal',
    cardRadius: 0.14,
    bulletStyle: 'dash',
  },
};
