import { useMemo, useState } from 'react';
import { MOODS } from '../../constants/moods.js';
import { todayLocal } from '../../utils/dates.js';
import {
  MONTH_TABS,
  WEEKDAYS,
  WEEKDAY_BARS,
  buildMonthWeeks,
  getMonthKey,
} from '../../utils/moodboard.js';
import DayTile from './DayTile.jsx';
import DayDetail from './DayDetail.jsx';
import './Moodboard.css';

export default function MoodGrid({
  entries = [],
  keepsakes = {},
  stickyNotes = {},
  settings = {},
  onUpdateStickyNote,
  onUpdateKeepsake,
  onUploadKeepsakePhoto,
  onRemoveKeepsakePhoto,
  onOpenEntry,
}) {
  const todayKey = todayLocal();

  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(null);
  const [activeMoodFilter, setActiveMoodFilter] = useState(null);

  const entriesByDate = useMemo(() => {
    const map = {};
    entries.forEach((entry) => {
      if (!entry.entryDate) return;
      if (!map[entry.entryDate]) {
        map[entry.entryDate] = entry;
      }
    });
    return map;
  }, [entries]);

  const monthKey = getMonthKey(viewYear, viewMonth);
  const currentTab = MONTH_TABS[viewMonth];
  const weeks = useMemo(() => buildMonthWeeks(viewYear, viewMonth), [viewYear, viewMonth]);

  const monthStats = useMemo(() => {
    const prefix = `${monthKey}-`;
    let entryCount = 0;
    let photoCount = 0;
    let eventCount = 0;

    Object.keys(entriesByDate).forEach((dateKey) => {
      if (dateKey.startsWith(prefix)) entryCount += 1;
    });

    Object.entries(keepsakes).forEach(([dateKey, item]) => {
      if (!dateKey.startsWith(prefix)) return;
      if (item.photo) photoCount += 1;
      if (item.canonEvent?.trim()) eventCount += 1;
    });

    return { entryCount, photoCount, eventCount };
  }, [entriesByDate, keepsakes, monthKey]);

  function stepMonth(delta) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function jumpToday() {
    const current = new Date();
    setViewYear(current.getFullYear());
    setViewMonth(current.getMonth());
  }

  return (
    <section className="mb-wrap" aria-label="Monthly moodboard">
      <div className="mb-month-tabs" role="tablist" aria-label="Months">
        {MONTH_TABS.map((tab, idx) => {
          const isActive = idx === viewMonth;
          return (
            <button
              key={tab.short}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`mb-month-tab ${isActive ? 'active' : ''}`}
              style={{
                '--tab-bg': tab.bg,
                '--tab-active': tab.active,
              }}
              onClick={() => setViewMonth(idx)}
            >
              {tab.short}
            </button>
          );
        })}
      </div>

      <div className="mb-spread mb-graph-paper">
        <aside className="mb-rail">
          <div className="mb-rail-month">
            <span className="mb-month-num">{viewMonth + 1}</span>
            <h1 className="mb-month-name">{currentTab.name.toUpperCase()}</h1>
            <div className="mb-year-row">
              <button
                type="button"
                className="mb-arrow-btn"
                aria-label="Previous month"
                onClick={() => stepMonth(-1)}
              >
                ‹
              </button>
              <span className="mb-year-text">{viewYear}</span>
              <button
                type="button"
                className="mb-arrow-btn"
                aria-label="Next month"
                onClick={() => stepMonth(1)}
              >
                ›
              </button>
              <button type="button" className="mb-today-btn" onClick={jumpToday}>
                Today
              </button>
            </div>
          </div>

          <div className="mb-legend" aria-label="Filter by mood">
            {MOODS.map((m) => (
              <button
                key={m.key}
                type="button"
                className={`mb-legend-btn ${activeMoodFilter === m.key ? 'active' : ''}`}
                onClick={() =>
                  setActiveMoodFilter((prev) => (prev === m.key ? null : m.key))
                }
                title={`Highlight ${m.label} days`}
              >
                <span
                  className="mb-legend-dot"
                  style={{
                    backgroundColor: m.key === 'calm' ? settings.calmColor || m.color : m.color,
                  }}
                />
                <span>{m.label}</span>
              </button>
            ))}
            {activeMoodFilter && (
              <button
                type="button"
                className="mb-legend-clear"
                onClick={() => setActiveMoodFilter(null)}
              >
                Show all
              </button>
            )}
          </div>

          <p className="mb-rail-stats">
            {monthStats.entryCount} entries · {monthStats.photoCount} pics ·{' '}
            {monthStats.eventCount} moments
          </p>

          <div className="mb-sticky">
            <span className="mb-sticky-tape" aria-hidden="true" />
            <textarea
              className="mb-sticky-input"
              aria-label="Monthly intention note"
              placeholder="A tiny note for this month..."
              rows={3}
              value={stickyNotes[monthKey] ?? ''}
              onChange={(e) => onUpdateStickyNote(monthKey, e.target.value)}
            />
          </div>
        </aside>

        <div className="mb-grid-area">
          <div className={`mb-weekday-row ${settings.showWeekLabels ? 'has-weeks' : ''}`}>
            {settings.showWeekLabels && <span className="mb-week-gutter" />}
            {WEEKDAYS.map((day, idx) => (
              <div
                key={day}
                className="mb-weekday-cell"
                style={{ '--day-strip': WEEKDAY_BARS[idx] }}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="mb-weeks">
            {weeks.map((week) => (
              <div
                key={week.days[0].dateKey}
                className={`mb-week-row ${settings.showWeekLabels ? 'has-weeks' : ''}`}
              >
                {settings.showWeekLabels && (
                  <span className="mb-week-label" aria-hidden="true">
                    {week.label}
                  </span>
                )}
                {week.days.map((cell) => (
                  <DayTile
                    key={cell.dateKey}
                    dateKey={cell.dateKey}
                    dayNumber={cell.dayNumber}
                    inCurrentMonth={cell.inCurrentMonth}
                    isToday={cell.dateKey === todayKey}
                    entry={entriesByDate[cell.dateKey]}
                    keepsake={keepsakes[cell.dateKey]}
                    activeMoodFilter={activeMoodFilter}
                    tiltPolaroids={settings.tiltPolaroids}
                    calmColor={settings.calmColor}
                    onSelect={setSelectedDateKey}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedDateKey && (
        <DayDetail
          key={selectedDateKey}
          dateKey={selectedDateKey}
          entry={entriesByDate[selectedDateKey]}
          keepsake={keepsakes[selectedDateKey]}
          onClose={() => setSelectedDateKey(null)}
          onOpenEntry={(dateKey, existingEntry) => {
            setSelectedDateKey(null);
            onOpenEntry(dateKey, existingEntry);
          }}
          onUpdateKeepsake={onUpdateKeepsake}
          onUploadPhoto={onUploadKeepsakePhoto}
          onRemovePhoto={onRemoveKeepsakePhoto}
        />
      )}
    </section>
  );
}