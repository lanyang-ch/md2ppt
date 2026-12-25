import type { Theme } from '../../types.js';
import {
  DEFAULT_CANVAS,
  DEFAULT_FONTS,
  DEFAULT_FONT_SIZES,
  DEFAULT_STYLE,
} from '../base.js';

export const techDarkTheme: Theme = {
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
  style: DEFAULT_STYLE,
};
