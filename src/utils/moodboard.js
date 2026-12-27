import { MOOD_MAP, DEFAULT_MOOD } from '../constants/moods.js';
import { getCalmSwatch } from '../constants/preferences.js';

/** Pastel binder tabs inspired by a Hobonichi paper planner */
export const MONTH_TABS = [
  { short: 'JAN', name: 'January', bg: '#F4DBD4', active: '#E8B8AC' },
  { short: 'FEB', name: 'February', bg: '#F2D8E0', active: '#E3B0C0' },
  { short: 'MAR', name: 'March', bg: '#F4E3C9', active: '#E6C99B' },
  { short: 'APR', name: 'April', bg: '#EFE7C4', active: '#E1D294' },
  { short: 'MAY', name: 'May', bg: '#E4ECC8', active: '#C9D89C' },
  { short: 'JUN', name: 'June', bg: '#CFE4CF', active: '#A6CCA7' },
  { short: 'JUL', name: 'July', bg: '#C9E1E2', active: '#9AC6C8' },
  { short: 'AUG', name: 'August', bg: '#CFE0EC', active: '#A3C1D8' },
  { short: 'SEP', name: 'September', bg: '#D6D8EA', active: '#B1B6D8' },
  { short: 'OCT', name: 'October', bg: '#E2D6E9', active: '#C5B0D3' },
  { short: 'NOV', name: 'November', bg: '#EAD6E2', active: '#D4B0C6' },
  { short: 'DEC', name: 'December', bg: '#D8E5D4', active: '#AEC7A8' },
];

export const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** Subtle pastel strip along each weekday column header */
export const WEEKDAY_BARS = [
  '#BFD3C1',
  '#F2B08F',
  '#F6D58E',
  '#A9BFD6',
  '#C9BBD9',
  '#D99A92',
  '#B5D6CE',
];

/** Local-time YYYY-MM-DD key */
export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getMonthKey(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function formatLongDate(dateKey) {
  return parseDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateKey) {
  return parseDateKey(dateKey).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getWeekLabel(date) {
  const temp = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  temp.setDate(temp.getDate() + 4 - (temp.getDay() || 7));
  const yearStart = new Date(temp.getFullYear(), 0, 1);
  const weekNo = Math.ceil(((temp - yearStart) / 86400000 + 1) / 7);
  return `W${String(weekNo).padStart(2, '0')}`;
}

/** Build weeks (each with 7 day cells) covering the requested month */
export function buildMonthWeeks(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startOffset = firstDay.getDay();
  const totalCells = Math.ceil((startOffset + lastDay.getDate()) / 7) * 7;

  const weeks = [];
  let currentWeek = [];

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, monthIndex, 1 + (i - startOffset));
    currentWeek.push({
      date: cellDate,
      dateKey: toDateKey(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
    });

    if (currentWeek.length === 7) {
      weeks.push({
        label: getWeekLabel(currentWeek[3].date),
        days: currentWeek,
      });
      currentWeek = [];
    }
  }
  return weeks;
}

/**
 * Computes a DayTile's colour and primary keepsake purely at render time:
 * 1. Entry written that day -> entry's mood colour
 * 2. No entry, user picked a colour -> that colour
 * 3. Keepsake only -> Calm default (#BFD3C1)
 * 4. Nothing saved -> empty outline
 */
export function getTileAppearance(entry, keepsake, calmColor) {
  const hasEntry = Boolean(entry && (entry.id || entry.title || entry.content));
  const hasPhoto = Boolean(keepsake?.photo);
  const hasEvent = Boolean(keepsake?.canonEvent?.trim());
  const hasSong = Boolean(keepsake?.songUrl?.trim());
  const hasKeepsake = hasPhoto || hasEvent || hasSong;
  const pickedMood = keepsake?.colorMood ? MOOD_MAP[keepsake.colorMood] : null;

  let mood = null;
  let source = 'empty';

  if (hasEntry) {
    mood = MOOD_MAP[entry.mood] || DEFAULT_MOOD;
    source = 'entry';
  } else if (pickedMood) {
    mood = pickedMood;
    source = 'picked';
  } else if (hasKeepsake) {
    mood = DEFAULT_MOOD;
    source = 'keepsake';
  }

  // Apply the user's chosen default calm colour whenever the tile resolves to "calm"
  if (mood?.key === 'calm' && calmColor) {
    const swatch = getCalmSwatch(calmColor);
    mood = {
      ...mood,
      color: swatch.color,
      soft: swatch.soft,
      bar: swatch.bar,
    };
  }

  // Visual priority: photo > event > song > mood/entry > empty
  let primaryType = 'empty';
  if (hasPhoto) primaryType = 'photo';
  else if (hasEvent) primaryType = 'event';
  else if (hasSong) primaryType = 'song';
  else if (hasEntry || mood) primaryType = 'mood';

  return {
    mood,
    source,
    hasEntry,
    hasPhoto,
    hasEvent,
    hasSong,
    hasKeepsake,
    primaryType,
    bgColor: mood ? mood.soft : 'transparent',
    fillColor: mood ? mood.color : null,
    barColor: mood ? mood.bar : null,
  };
}

/**
 * Strict embed URL parser for Spotify & YouTube links.
 * Returns { provider, label, embedUrl, originalUrl } or null.
 */
export function parseSongUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed;
  try {
    parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  if (host === 'open.spotify.com') {
    const match = parsed.pathname.match(/\/(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
    if (match) {
      return {
        provider: 'spotify',
        label: 'Spotify',
        embedUrl: `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`,
        originalUrl: parsed.toString(),
      };
    }
  }

  if (host === 'youtu.be') {
    const videoId = parsed.pathname.slice(1).split('/')[0];
    if (/^[A-Za-z0-9_-]{6,15}$/.test(videoId)) {
      return {
        provider: 'youtube',
        label: 'YouTube',
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        originalUrl: parsed.toString(),
      };
    }
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    let videoId = parsed.searchParams.get('v');
    if (!videoId) {
      const shortsMatch = parsed.pathname.match(/\/(shorts|embed)\/([A-Za-z0-9_-]{6,15})/);
      if (shortsMatch) videoId = shortsMatch[2];
    }
    if (videoId && /^[A-Za-z0-9_-]{6,15}$/.test(videoId)) {
      return {
        provider: 'youtube',
        label: 'YouTube',
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        originalUrl: parsed.toString(),
      };
    }
  }

  return {
    provider: 'link',
    label: host,
    embedUrl: null,
    originalUrl: parsed.toString(),
  };
}
