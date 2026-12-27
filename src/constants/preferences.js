/**
 * Shared options for user-configurable Pages preferences.
 * Kept in one place so Settings, KeepsakeContext, Editor, and Moodboard stay in sync.
 */

export const WRITING_FONTS = [
  {
    key: 'serif',
    label: 'Serif',
    stack: "'Fraunces', Georgia, 'Palatino Linotype', serif",
  },
  {
    key: 'sans',
    label: 'Sans',
    stack: "'Nunito Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  {
    key: 'handwritten',
    label: 'Handwritten',
    stack: "'Caveat', 'Bradley Hand', 'Segoe Print', cursive",
  },
];

export const WRITING_FONT_MAP = Object.fromEntries(
  WRITING_FONTS.map((font) => [font.key, font])
);

export const CALM_SWATCHES = [
  {
    key: 'sage',
    label: 'Sage',
    color: '#BFD3C1',
    soft: '#EEF4EE',
    bar: '#97B89B',
  },
  {
    key: 'mist',
    label: 'Mist Blue',
    color: '#B5CDD9',
    soft: '#ECF3F6',
    bar: '#82A8BA',
  },
  {
    key: 'seafoam',
    label: 'Seafoam',
    color: '#B5D6CE',
    soft: '#EAF4F1',
    bar: '#82B5A9',
  },
  {
    key: 'lavender',
    label: 'Lavender',
    color: '#C9BBD9',
    soft: '#F3EFF7',
    bar: '#A996C0',
  },
  {
    key: 'sand',
    label: 'Warm Sand',
    color: '#E4D2B4',
    soft: '#F7F1E6',
    bar: '#C9B088',
  },
];

export const CALM_SWATCH_MAP = Object.fromEntries(
  CALM_SWATCHES.map((swatch) => [swatch.color, swatch])
);

export function getCalmSwatch(color) {
  return CALM_SWATCH_MAP[color] || CALM_SWATCHES[0];
}
