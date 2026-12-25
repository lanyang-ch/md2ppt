import type { Theme } from '../../types.js';
import { DEFAULT_CANVAS, DEFAULT_FONTS, DEFAULT_FONT_SIZES } from '../base.js';

export const cyberSlateTheme: Theme = {
  name: 'cyber-slate',
  label: '极客碳黑',
  description: '深石墨炭黑配霓虹紫与翡翠代码标签，适合 AI 工具演示与硬核技术演讲',
  colors: {
    background: '0D0F14',
    surface: '151922',
    surfaceAlt: '1B212E',
    accent: 'A78BFA',
    accentSoft: '241D3B',
    textPrimary: 'F3F4F6',
    textSecondary: 'C4C9D4',
    textMuted: '8A93A6',
    border: '2A3142',
    codeBg: '080A0E',
    codeHeaderBg: '171C28',
    codeText: 'E5E7EB',
    codeLabel: '34D399',
    tableHeaderBg: '4C1D95',
    tableHeaderText: 'F5F3FF',
    tableRowAltBg: '1A202D',
    quoteBg: '1C1830',
  },
  fonts: DEFAULT_FONTS,
  fontSize: DEFAULT_FONT_SIZES,
  canvas: DEFAULT_CANVAS,
  style: {
    coverVariant: 'frame-editorial',
    headerVariant: 'top-bar',
    cardRadius: 0,
    bulletStyle: 'square',
  },
};
