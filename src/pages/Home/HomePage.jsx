import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useEntries } from '../../context/EntriesContext.jsx';
import { useKeepsakes } from '../../context/KeepsakeContext.jsx';
import { MOODS, MOOD_MAP } from '../../constants/moods.js';
import { todayLocal } from '../../utils/dates.js';
import {
  formatLongDate,
  formatShortDate,
  getTileAppearance,
  parseDateKey,
  toDateKey,
} from '../../utils/moodboard.js';
import Keepsake from '../../Components/Keepsake/Keepsake.jsx';
import './HomePage.css';

function stripHtml(value = '') {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function HomePage() {
  const navigate = useNavigate();
  const { entries } = useEntries();
  const {
    keepsakes,
    settings,
    upsertKeepsake,
    uploadKeepsakePhoto,
    removeKeepsakePhoto,
  } = useKeepsakes();

  const todayKey = todayLocal();
  const todayDate = useMemo(() => parseDateKey(todayKey), [todayKey]);
  const currentMonthName = todayDate.toLocaleDateString('en-US', { month: 'long' });
  const currentMonthPrefix = todayKey.slice(0, 7);

  // Latest entry per date for instant lookup
  const entriesByDate = useMemo(() => {
    const map = {};
    entries.forEach((entry) => {
      if (entry.entryDate && !map[entry.entryDate]) {
        map[entry.entryDate] = entry;
      }
    });
    return map;
  }, [entries]);

  const todayEntry = entriesByDate[todayKey];
  const todayKeepsake = keepsakes[todayKey];
  const todayAppearance = getTileAppearance(todayEntry, todayKeepsake, settings.calmColor);

  // Current month stats + last 8 days mood strip
  const monthSummary = useMemo(() => {
    const prefix = `${currentMonthPrefix}-`;
    let entryCount = 0;
    let photoCount = 0;
    let momentCount = 0;

    Object.keys(entriesByDate).forEach((dateKey) => {
      if (dateKey.startsWith(prefix)) entryCount += 1;
    });

    Object.entries(keepsakes).forEach(([dateKey, item]) => {
      if (!dateKey.startsWith(prefix)) return;
      if (item.photo) photoCount += 1;
      if (item.canonEvent?.trim()) momentCount += 1;
    });

    const recentDays = [];
    for (let i = 7; i >= 0; i -= 1) {
      const d = new Date(todayDate);
      d.setDate(todayDate.getDate() - i);
      const key = toDateKey(d);
      const app = getTileAppearance(entriesByDate[key], keepsakes[key], settings.calmColor);
      recentDays.push({
        key,
        color: app.fillColor,
        label: app.mood ? `${formatShortDate(key)} · ${app.mood.label}` : formatShortDate(key),
      });
    }

    return { entryCount, photoCount, momentCount, recentDays };
  }, [currentMonthPrefix, entriesByDate, keepsakes, todayDate, settings.calmColor]);

  // Earlier pages ledger (up to 6 most recent entries)
  const recentEntries = useMemo(() => {
    return [...entries]
      .sort((a, b) => {
        const dateCmp = (b.entryDate || '').localeCompare(a.entryDate || '');
        if (dateCmp !== 0) return dateCmp;
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      })
      .slice(0, 6);
  }, [entries]);

  const journalOwner = settings.displayName?.trim()
    ? `${settings.displayName.trim()}’s`
    : 'your';

  return (
    <div className="hm-page">
      <div className="hm-wash">
        {/* 1. Quiet Top Bar (no sidebar, no All Entries, no Moodboard; Settings as plain link) */}
        <header className="hm-header">
          <Link to="/" className="hm-brand">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 19C6.5 11.5 11.5 6.5 19.5 4.5C18.5 12 13.5 17 5 19Z"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4.5 19.5C9 15 13 11 17 7.5"
                stroke="var(--text-heading)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <span className="hm-brand-word">Pages</span>
          </Link>

          <Link to="/settings" className="hm-quiet-link hm-settings-link">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span>Settings</span>
          </Link>
        </header>

        {/* 2. Airy Welcome Hero */}
        <section className="hm-hero">
          <p className="hm-eyebrow">{formatLongDate(todayKey)}</p>
          <h1 className="hm-title">Welcome to {journalOwner} journal</h1>
          <p className="hm-subtitle">
            A quiet, sunlit space to leave a few lines from today and save the little things worth keeping.
          </p>

          <div className="hm-cta-wrap">
            <button
              type="button"
              className="hm-cta-btn"
              onClick={() =>
                todayEntry?.id
                  ? navigate(`/entries/${todayEntry.id}`)
                  : navigate(`/new-entry?date=${todayKey}`)
              }
            >
              <span>{todayAppearance.hasEntry ? 'Open today’s page' : 'Open a blank page'}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="hm-mood-hint" aria-hidden="true">
            <span>Moods</span>
            {MOODS.slice(0, 6).map((m) => (
              <span
                key={m.key}
                className="hm-mood-hint-dot"
                style={{
                  backgroundColor: m.key === 'calm' ? settings.calmColor || m.color : m.color,
                }}
              />
            ))}
          </div>
        </section>

        {/* 3. Open Daily Pin Section (formerly Today's keepsake) */}
        <Keepsake
          dateKey={todayKey}
          keepsake={todayKeepsake}
          hasEntryToday={todayAppearance.hasEntry}
          settings={settings}
          onUpdate={upsertKeepsake}
          onUploadPhoto={uploadKeepsakePhoto}
          onRemovePhoto={removeKeepsakePhoto}
        />

        {/* 4. Gentle Month Strip Peek -> Moodboard */}
        <section className="hm-month-strip" aria-label={`${currentMonthName} summary`}>
          <div className="hm-month-strip-inner">
            <div>
              <p className="hm-strip-label">{currentMonthName} at a glance</p>
              <p className="hm-strip-stats">
                {monthSummary.entryCount} entries · {monthSummary.photoCount} photos ·{' '}
                {monthSummary.momentCount} moments saved
              </p>
            </div>

            <div className="hm-strip-right">
              <div className="hm-strip-squares" aria-label="Last 8 days">
                {monthSummary.recentDays.map((day) => (
                  <span
                    key={day.key}
                    className={`hm-strip-square ${day.color ? '' : 'is-empty'}`}
                    style={day.color ? { backgroundColor: day.color } : undefined}
                    title={day.label}
                  />
                ))}
              </div>

              <Link to="/moodboard" className="hm-quiet-link hm-strip-link">
                Open Moodboard →
              </Link>
            </div>
          </div>
        </section>

        {/* 5. Paper Window–Style Earlier Pages Ledger */}
        <section className="hm-ledger-section" aria-label="Earlier pages">
          <div className="hm-ledger-head">
            <div>
              <span className="hm-ledger-eyebrow">Recent writing</span>
              <h2 className="hm-ledger-title">Earlier pages</h2>
            </div>
            <span className="hm-ledger-hint">hover a line to peek inside</span>
          </div>

          {recentEntries.length > 0 ? (
            <ul className="hm-ledger-list">
              {recentEntries.map((entry) => {
                const mood = MOOD_MAP[entry.mood];
                const preview = stripHtml(entry.content);
                const shortPreview =
                  preview.length > 140 ? `${preview.slice(0, 140)}…` : preview;

                return (
                  <li key={entry.id} className="hm-ledger-item">
                    <button
                      type="button"
                      className="hm-ledger-row"
                      onClick={() => navigate(`/entries/${entry.id}`)}
                    >
                      <span className="hm-ledger-main">
                        <span className="hm-ledger-left">
                          <span className="hm-ledger-date">
                            {entry.entryDate ? formatShortDate(entry.entryDate) : '—'}
                          </span>
                          <span className="hm-ledger-entry-title">
                            {entry.title || 'Untitled page'}
                          </span>
                        </span>
                        <span className="hm-ledger-right">
                          <span className="hm-ledger-mood">
                            {mood?.label?.toLowerCase() || 'calm'}
                          </span>
                          <span
                            className="hm-ledger-dot"
                            style={{
                              backgroundColor:
                                !mood || mood.key === 'calm'
                                  ? settings.calmColor || mood?.color || '#BFD3C1'
                                  : mood.color,
                            }}
                          />
                        </span>
                      </span>

                      {shortPreview && (
                        <span className="hm-ledger-preview">{shortPreview}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="hm-ledger-empty">
              Your journal is still quiet. Start with a single sentence on a blank page.
            </p>
          )}

          <div className="hm-ledger-footer">
            <Link to="/all-entries" className="hm-quiet-link hm-browse-link">
              Browse all entries →
            </Link>
          </div>
        </section>

        {/* 6. Quiet Endpaper Footer */}
        <footer className="hm-footer">
          <p className="hm-footer-quote">
            “Keep the ordinary days. They quietly become the ones you miss.”
          </p>
          <p className="hm-footer-meta">Pages · Private Journal</p>
        </footer>
      </div>
    </div>
  );
}
