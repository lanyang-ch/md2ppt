import type { Theme } from '../../types.js';
import { DEFAULT_CANVAS, DEFAULT_FONTS, DEFAULT_FONT_SIZES } from '../base.js';

export const businessNavyTheme: Theme = {
  name: 'business-navy',
  label: '商务深蓝',
  description: '纯白画布配藏青顶底色带与锐利直角卡片，适合高管汇报与商业提案',
  colors: {
    background: 'FFFFFF',
    surface: 'F8FAFC',
    surfaceAlt: 'EEF2F6',
    accent: '0F3D6E',
    accentSoft: 'E2ECF7',
    textPrimary: '0B192C',
    textSecondary: '334E68',
    textMuted: '627D98',
    border: 'CBD5E1',
    codeBg: '0D1B2A',
    codeHeaderBg: '1B263B',
    codeText: 'E2E8F0',
    codeLabel: '7CC0FF',
    tableHeaderBg: '0B2545',
    tableHeaderText: 'FFFFFF',
    tableRowAltBg: 'F1F5F9',
    quoteBg: 'F0F5FA',
  },
  fonts: DEFAULT_FONTS,
  fontSize: DEFAULT_FONT_SIZES,
  canvas: DEFAULT_CANVAS,
  style: {
    coverVariant: 'band-bottom',
    headerVariant: 'top-bar',
    cardRadius: 0,
    bulletStyle: 'square',
  },
};
