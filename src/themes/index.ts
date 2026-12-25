import type { Theme } from '../types.js';
import { businessNavyTheme } from './presets/business-navy.js';
import { cyberSlateTheme } from './presets/cyber-slate.js';
import { editorialWarmTheme } from './presets/editorial-warm.js';
import { forestZenTheme } from './presets/forest-zen.js';
import { minimalLightTheme } from './presets/minimal-light.js';
import { techDarkTheme } from './presets/tech-dark.js';

export const DEFAULT_THEME_NAME = 'minimal-light';

export const THEMES: Record<string, Theme> = {
  [minimalLightTheme.name]: minimalLightTheme,
  [techDarkTheme.name]: techDarkTheme,
  [editorialWarmTheme.name]: editorialWarmTheme,
  [businessNavyTheme.name]: businessNavyTheme,
  [forestZenTheme.name]: forestZenTheme,
  [cyberSlateTheme.name]: cyberSlateTheme,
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
