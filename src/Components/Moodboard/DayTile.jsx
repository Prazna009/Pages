import { getTileAppearance } from '../../utils/moodboard.js';

/**
 * Single memory tile on the Moodboard planner grid.
 * Derives its background colour and primary sticker purely at render time
 * from (entry, keepsake), so editing an entry's mood updates the board automatically.
 */
export default function DayTile({
  dateKey,
  dayNumber,
  inCurrentMonth,
  isToday,
  entry,
  keepsake,
  activeMoodFilter,
  tiltPolaroids = true,
  calmColor,
  onSelect,
}) {
  const appearance = getTileAppearance(entry, keepsake, calmColor);
  const { mood, hasEntry, hasEvent, hasSong, primaryType, bgColor, barColor, fillColor } =
    appearance;

  const isDimmed = Boolean(activeMoodFilter) && (!mood || mood.key !== activeMoodFilter);

  // Subtle deterministic polaroid tilt for scrapbook warmth
  const tiltDeg = tiltPolaroids ? ((dayNumber % 5) - 2) * 1.1 : 0;

  // Corner micro badges when a day holds more than one keepsake
  const extraIcons = [];
  if (primaryType === 'photo' && hasEvent) extraIcons.push(keepsake.canonIcon || '⭐');
  if (primaryType === 'photo' && hasSong) extraIcons.push('🎵');
  if (primaryType === 'event' && hasSong) extraIcons.push('🎵');

  const classes = [
    'mb-day-tile',
    inCurrentMonth ? 'in-month' : 'out-month',
    isToday ? 'is-today' : '',
    appearance.source === 'empty' ? 'is-empty' : 'has-memory',
    isDimmed ? 'is-dimmed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={() => onSelect(dateKey)}
      style={{
        '--tile-bg': bgColor,
        '--tile-bar': barColor || 'transparent',
        '--tile-mood': fillColor || '#d7cab3',
      }}
      aria-label={`${dateKey}${mood ? `, ${mood.label}` : ''}${
        hasEntry ? ', entry written' : ''
      }${hasEvent ? `, ${keepsake.canonEvent}` : ''}`}
    >
      <span className="mb-tile-top-bar" aria-hidden="true" />

      <span className="mb-tile-head">
        <span className={`mb-day-num ${isToday ? 'is-today-pill' : ''}`}>
          {dayNumber}
        </span>

        <span className="mb-tile-marks">
          {hasEntry && (
            <span
              className="mb-entry-dot"
              title={`Entry: ${entry.title || 'Untitled'}`}
              style={{ backgroundColor: mood?.bar || '#6b8e6e' }}
            />
          )}
          {extraIcons.map((icon, idx) => (
            <span key={idx} className="mb-mini-icon" aria-hidden="true">
              {icon}
            </span>
          ))}
        </span>
      </span>

      <span className="mb-tile-body">
        {primaryType === 'photo' && (
          <span
            className="mb-tile-polaroid"
            style={{ transform: `rotate(${tiltDeg}deg)` }}
          >
            <img src={keepsake.photo} alt={keepsake.photoCaption || 'Day keepsake'} />
          </span>
        )}

        {primaryType === 'event' && (
          <span className="mb-tile-event">
            <span className="mb-sticker-emoji" aria-hidden="true">
              {keepsake.canonIcon || '⭐'}
            </span>
            <span className="mb-hand-note">{keepsake.canonEvent}</span>
          </span>
        )}

        {primaryType === 'song' && (
          <span className="mb-tile-song">
            <span className="mb-sticker-emoji" aria-hidden="true">
              🎵
            </span>
            <span className="mb-hand-note mb-song-note">
              {'Song saved'}
            </span>
          </span>
        )}

        {primaryType === 'mood' && hasEntry && (
          <span className="mb-tile-entry">
            <span className="mb-hand-note">{entry.title || 'Journal entry'}</span>
          </span>
        )}
      </span>
    </button>
  );
}
