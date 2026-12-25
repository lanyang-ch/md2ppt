import type { Theme } from '../../types.js';
import {
  DEFAULT_CANVAS,
  DEFAULT_FONTS,
  DEFAULT_FONT_SIZES,
  DEFAULT_STYLE,
} from '../base.js';

export const minimalLightTheme: Theme = {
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
  style: DEFAULT_STYLE,
};
