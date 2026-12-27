import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  WRITING_FONT_MAP,
  WRITING_FONTS,
  CALM_SWATCHES,
  getCalmSwatch,
} from '../constants/preferences.js';

const KEEPSAKES_KEY = 'pages_keepsakes';
const STICKY_KEY = 'pages_sticky_notes';
const SETTINGS_KEY = 'pages_settings';

/** Offline cozy SVG polaroid art so demo tiles always look crisp */
function makePolaroidArt({ bgTop, bgBottom, accent, hill1, hill2, shape }) {
  const shapes = {
    coffee: `
      <rect x="82" y="96" width="76" height="62" rx="14" fill="#FCFBF7" stroke="#5A5045" stroke-width="3"/>
      <path d="M158 110c18 0 18 28 0 28" fill="none" stroke="#5A5045" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="120" cy="96" rx="36" ry="7" fill="#A07855"/>
      <path d="M104 78c-4-10 4-14 0-22M122 74c-4-10 4-14 0-22M138 78c-4-10 4-14 0-22" fill="none" stroke="#F8F5EE" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="120" cy="166" rx="56" ry="8" fill="#E8DFD3"/>
    `,
    sunset: `
      <circle cx="120" cy="108" r="34" fill="#FFF3CF" opacity="0.95"/>
      <path d="M0 132 Q65 98 130 128 T240 118 L240 200 L0 200 Z" fill="${hill1}"/>
      <path d="M0 154 Q80 126 165 152 T240 144 L240 200 L0 200 Z" fill="${hill2}"/>
    `,
    books: `
      <rect x="48" y="132" width="144" height="24" rx="5" fill="#9DBBA0" stroke="#4D5E4E" stroke-width="2"/>
      <rect x="58" y="106" width="124" height="26" rx="5" fill="#F2B08F" stroke="#7A5645" stroke-width="2"/>
      <rect x="70" y="84" width="100" height="22" rx="5" fill="#F6D58E" stroke="#7D6838" stroke-width="2"/>
      <path d="M180 76c6-12 18-16 24-10-2 12-10 22-24 22z" fill="#6B8E6E"/>
      <line x1="180" y1="88" x2="180" y2="112" stroke="#6B8E6E" stroke-width="2.5"/>
    `,
    winter: `
      <circle cx="182" cy="52" r="18" fill="#FFF7DE" opacity="0.9"/>
      <circle cx="52" cy="44" r="3" fill="#FFF"/><circle cx="94" cy="30" r="2.5" fill="#FFF"/>
      <circle cx="132" cy="56" r="3" fill="#FFF"/><circle cx="66" cy="76" r="2" fill="#FFF"/>
      <circle cx="150" cy="84" r="2.5" fill="#FFF"/><circle cx="204" cy="96" r="2.5" fill="#FFF"/>
      <path d="M0 146 Q68 118 140 142 T240 132 L240 200 L0 200 Z" fill="#EDF3F8"/>
      <polygon points="82,138 98,98 114,138" fill="#6B8E6E"/>
      <polygon points="62,146 80,108 98,146" fill="#557A5B"/>
      <polygon points="154,142 168,110 182,142" fill="#7C9E82"/>
    `,
    cake: `
      <rect x="64" y="106" width="112" height="50" rx="8" fill="#FCFBF7" stroke="#6B5A50" stroke-width="2.5"/>
      <path d="M64 120c14 14 24-2 36 8s22-6 36 6 24-8 40-2" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>
      <rect x="115" y="70" width="10" height="36" rx="3" fill="#F2B08F"/>
      <path d="M120 48c9 10 9 18 0 22-9-4-9-12 0-22z" fill="#F6D58E"/>
      <ellipse cx="120" cy="162" rx="74" ry="8" fill="#E3DAD0"/>
    `,
  };
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${bgTop}"/>
          <stop offset="100%" stop-color="${bgBottom}"/>
        </linearGradient>
      </defs>
      <rect width="240" height="200" fill="url(#g)"/>
      ${shapes[shape] || ''}
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const DEMO_KEEPSAKES = {
  '2026-12-02': {
    date: '2026-12-02',
    photo: makePolaroidArt({ bgTop: '#EFE4D6', bgBottom: '#DDD0BF', shape: 'coffee' }),
    photoCaption: 'Quiet chai before the city woke up',
    songUrl: '',
    canonEvent: '',
    canonIcon: '⭐',
    colorMood: 'calm',
  },
  '2026-12-05': {
    date: '2026-12-05',
    photo: makePolaroidArt({
      bgTop: '#F4C7AE',
      bgBottom: '#E69E82',
      hill1: '#A98A88',
      hill2: '#6B5C68',
      shape: 'sunset',
    }),
    photoCaption: 'Apricot sky from the terrace',
    songUrl: '',
    songTitle: '',
    canonEvent: '',
    canonIcon: '⭐',
    colorMood: 'excited',
  },
  '2026-12-08': {
    date: '2026-12-08',
    photo: '',
    photoCaption: '',
    songUrl: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC',
    songTitle: 'Evening Walk Mix',
    canonEvent: '',
    canonIcon: '⭐',
    colorMood: '',
  },
  '2026-12-13': {
    date: '2026-12-13',
    photo: '',
    photoCaption: '',
    songUrl: '',
    songTitle: '',
    canonEvent: 'Shipped the new Moodboard!',
    canonIcon: '⭐',
    colorMood: 'excited',
  },
  '2026-12-16': {
    date: '2026-12-16',
    photo: makePolaroidArt({ bgTop: '#F2EFE6', bgBottom: '#E0E8DC', shape: 'books' }),
    photoCaption: 'Slow afternoon with my sketchbook',
    songUrl: 'https://open.spotify.com/track/7qiZfU4dY1lWllzX7mPBI3',
    songTitle: 'Paper & Rain',
    canonEvent: '',
    canonIcon: '⭐',
    colorMood: 'calm',
  },
  '2026-12-19': {
    date: '2026-12-19',
    photo: '',
    photoCaption: '',
    songUrl: '',
    songTitle: '',
    canonEvent: 'Coffee & sketchbook downtown',
    canonIcon: '🎉',
    colorMood: 'happy',
  },
  '2026-12-22': {
    date: '2026-12-22',
    photo: makePolaroidArt({ bgTop: '#95AEC9', bgBottom: '#C7D6E4', shape: 'winter' }),
    photoCaption: 'Longest night of the year',
    songUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    songTitle: 'Winter Lofi Evening',
    canonEvent: '',
    canonIcon: '⭐',
    colorMood: 'anxious',
  },
  '2026-12-24': {
    date: '2026-12-24',
    photo: makePolaroidArt({
      bgTop: '#F8DFCC',
      bgBottom: '#EAC0AC',
      accent: '#F2B08F',
      shape: 'cake',
    }),
    photoCaption: 'Finished the router & baked cake',
    songUrl: '',
    songTitle: '',
    canonEvent: 'Cozy Christmas Eve',
    canonIcon: '🎉',
    colorMood: 'productive',
  },
  '2026-11-28': {
    date: '2026-11-28',
    photo: makePolaroidArt({
      bgTop: '#EED2B5',
      bgBottom: '#D9A782',
      hill1: '#8F6A58',
      hill2: '#5B4942',
      shape: 'sunset',
    }),
    photoCaption: 'November dusk at the park',
    songUrl: '',
    songTitle: '',
    canonEvent: '',
    canonIcon: '⭐',
    colorMood: 'sad',
  },
};

export const DEMO_STICKY_NOTES = {
  '2026-12': 'Lucky to be here.\nSlow mornings, warm chai, quiet wins.',
  '2026-11': 'Golden leaves and softer expectations.',
};

export const DEFAULT_SETTINGS = {
  displayName: 'Prazna',
  photo: '',
  theme: 'light',
  writingFont: 'serif',
  calmColor: CALM_SWATCHES[0].color,
  showPhotoSlot: true,
  showSongSlot: true,
  showCanonSlot: true,
  showWeekLabels: true,
  tiltPolaroids: true,
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const KeepsakeContext = createContext(null);

export function KeepsakeProvider({ children }) {
  const [keepsakes, setKeepsakes] = useState(() => readJson(KEEPSAKES_KEY, DEMO_KEEPSAKES));
  const [stickyNotes, setStickyNotes] = useState(() => readJson(STICKY_KEY, DEMO_STICKY_NOTES));
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readJson(SETTINGS_KEY, {}),
  }));

  // Persist keepsakes (skip ephemeral blob: preview URLs until Supabase storage is connected)
  useEffect(() => {
    try {
      const sanitized = Object.fromEntries(
        Object.entries(keepsakes).map(([dateKey, item]) => [
          dateKey,
          item.photo && item.photo.startsWith('blob:') ? { ...item, photo: '' } : item,
        ])
      );
      localStorage.setItem(KEEPSAKES_KEY, JSON.stringify(sanitized));
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [keepsakes]);

  useEffect(() => {
    try {
      localStorage.setItem(STICKY_KEY, JSON.stringify(stickyNotes));
    } catch {
      // ignore
    }
  }, [stickyNotes]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Apply theme, writing font, and calm colour to <html> so the whole app updates live
  useEffect(() => {
    const root = document.documentElement;
    const font = WRITING_FONT_MAP[settings.writingFont] || WRITING_FONTS[0];
    const calm = getCalmSwatch(settings.calmColor);

    root.style.setProperty('--font-writing', font.stack);
    root.style.setProperty('--calm-color', calm.color);
    root.style.setProperty('--calm-soft', calm.soft);
    root.style.setProperty('--calm-bar', calm.bar);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const resolved =
        settings.theme === 'system'
          ? media.matches
            ? 'dark'
            : 'light'
          : settings.theme === 'dark'
            ? 'dark'
            : 'light';
      root.dataset.theme = resolved;
    };

    applyTheme();
    if (settings.theme === 'system') {
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }
  }, [settings.theme, settings.writingFont, settings.calmColor]);

  const upsertKeepsake = useCallback((dateKey, patch) => {
    setKeepsakes((prev) => {
      const existing = prev[dateKey] || {
        date: dateKey,
        photo: '',
        photoCaption: '',
        songUrl: '',
        songTitle: '',
        canonEvent: '',
        canonIcon: '⭐',
        colorMood: '',
      };
      return {
        ...prev,
        [dateKey]: { ...existing, ...patch, date: dateKey },
      };
    });
  }, []);

  const updateStickyNote = useCallback((monthKey, text) => {
    setStickyNotes((prev) => ({
      ...prev,
      [monthKey]: text,
    }));
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const restoreDemoKeepsakes = useCallback(() => {
    setKeepsakes(DEMO_KEEPSAKES);
    setStickyNotes(DEMO_STICKY_NOTES);
  }, []);

  const clearKeepsakes = useCallback(() => {
    setKeepsakes({});
    setStickyNotes({});
  }, []);

  const resetAllLocalData = useCallback(() => {
    try {
      localStorage.removeItem(KEEPSAKES_KEY);
      localStorage.removeItem(STICKY_KEY);
      localStorage.removeItem(SETTINGS_KEY);
      localStorage.removeItem('pages_entry_draft');
      localStorage.removeItem('pages_entries');
    } catch {
      // ignore
    }
    setKeepsakes({});
    setStickyNotes({});
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return (
    <KeepsakeContext.Provider
      value={{
        keepsakes,
        stickyNotes,
        settings,
        upsertKeepsake,
        updateStickyNote,
        updateSettings,
        restoreDemoKeepsakes,
        clearKeepsakes,
        resetAllLocalData,
      }}
    >
      {children}
    </KeepsakeContext.Provider>
  );
}

export function useKeepsakes() {
  return useContext(KeepsakeContext);
}
