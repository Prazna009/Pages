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
    key: 'washi',
    label: 'Washi Tape',
    color: '#B4D094',
    soft: '#EEF5E6',
    bar: '#8CB266',
  },
  {
    key: 'bead-soup',
    label: 'Bead Soup',
    color: '#98C1E9',
    soft: '#EAF3FC',
    bar: '#6BA3DA',
  },
  {
    key: 'sticker',
    label: 'Sticker Book',
    color: '#B3DFE8',
    soft: '#EBF7FA',
    bar: '#7FC2D0',
  },
  {
    key: 'gel-pen',
    label: 'Sparkly Gel Pen',
    color: '#D1CCEB',
    soft: '#F2F0FA',
    bar: '#ACA3DB',
  },
  {
    key: 'junk-journal',
    label: 'Junk Journal',
    color: '#F5AEC2',
    soft: '#FDECF1',
    bar: '#E57F9C',
  },
];

export const CALM_SWATCH_MAP = Object.fromEntries(
  CALM_SWATCHES.map((swatch) => [swatch.color, swatch])
);

export function getCalmSwatch(color) {
  return CALM_SWATCH_MAP[color] || CALM_SWATCHES[0];
}
