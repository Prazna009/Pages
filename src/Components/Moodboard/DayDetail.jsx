import { useEffect, useState } from 'react';
import { MOODS } from '../../constants/moods.js';
import {
  formatLongDate,
  getTileAppearance,
  parseSongUrl,
} from '../../utils/moodboard.js';

export default function DayDetail({
  dateKey,
  entry,
  keepsake,
  onClose,
  onOpenEntry,
  onUpdateKeepsake,
  onUploadPhoto,
  onRemovePhoto,
}) {
  const [editing, setEditing] = useState(false);
  const [eventText, setEventText] = useState(keepsake?.canonEvent || '');
  const [songUrl, setSongUrl] = useState(keepsake?.songUrl || '');
  const [photoCaption, setPhotoCaption] = useState(keepsake?.photoCaption || '');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState('');

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const appearance = getTileAppearance(entry, keepsake);
  const parsedSong = parseSongUrl(keepsake?.songUrl);
  const plainBody = (entry?.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  function handleSaveQuick(e) {
    e.preventDefault();
    onUpdateKeepsake(dateKey, {
      canonEvent: eventText.trim(),
      songUrl: songUrl.trim(),
      photoCaption: photoCaption.trim(),
    });
    setEditing(false);
  }

  function handlePickMood(moodKey) {
    onUpdateKeepsake(dateKey, {
      colorMood: keepsake?.colorMood === moodKey ? '' : moodKey,
    });
  }

  async function handlePhotoPick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setPhotoError('');
      setUploadingPhoto(true);
      await onUploadPhoto(dateKey, file);
    } catch (err) {
      setPhotoError(err.message || 'Could not upload photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleRemovePhoto() {
    try {
      setPhotoError('');
      setUploadingPhoto(true);
      await onRemovePhoto(dateKey);
      setPhotoCaption('');
    } catch (err) {
      setPhotoError(err.message || 'Could not remove photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  return (
    <div className="mb-detail-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className="mb-detail-card mb-graph-paper"
        style={{ '--detail-accent': appearance.barColor || '#BFD3C1' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-detail-strip" />

        <div className="mb-detail-header">
          <div>
            <p className="mb-detail-eyebrow">{formatLongDate(dateKey)}</p>
            <h2 className="mb-detail-title">
              {appearance.mood ? (
                <>
                  <span
                    className="mb-detail-swatch"
                    style={{ backgroundColor: appearance.mood.color }}
                  />
                  {appearance.mood.label} day
                  {appearance.source === 'entry' && (
                    <span className="mb-source-pill">from entry</span>
                  )}
                </>
              ) : (
                'A blank square'
              )}
            </h2>
          </div>

          <button
            type="button"
            className="mb-detail-close"
            aria-label="Close popup"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="mb-detail-body">
          {keepsake?.photo && (
            <figure className="mb-detail-polaroid">
              <img src={keepsake.photo} alt={keepsake.photoCaption || 'Photo of the day'} />
              {keepsake.photoCaption && <figcaption>{keepsake.photoCaption}</figcaption>}
            </figure>
          )}

          {keepsake?.canonEvent && (
            <div className="mb-detail-box mb-detail-event">
              <span className="mb-detail-emoji" aria-hidden="true">
                ⭐
              </span>
              <div>
                <p className="mb-detail-label">Moment</p>
                <p className="mb-detail-event-text">{keepsake.canonEvent}</p>
              </div>
            </div>
          )}

          {parsedSong && (
            <div className="mb-detail-box">
              <div className="mb-detail-song-head">
                <span>🎵 {'Song of the day'}</span>
                <a
                  href={parsedSong.originalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mb-detail-link"
                >
                  Open {parsedSong.label} ↗
                </a>
              </div>
              {parsedSong.embedUrl && (
                <iframe
                  title={'Song player'}
                  src={parsedSong.embedUrl}
                  className={
                    parsedSong.provider === 'spotify'
                      ? 'mb-iframe spotify'
                      : 'mb-iframe youtube'
                  }
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              )}
            </div>
          )}

          {entry && (entry.title || plainBody) && (
            <div className="mb-detail-box">
              <p className="mb-detail-label">
                Journal entry {entry.isFavorite ? '· ★' : ''}
              </p>
              <h3 className="mb-detail-entry-title">{entry.title || 'Untitled entry'}</h3>
              {plainBody && (
                <p className="mb-detail-entry-excerpt">
                  {plainBody.length > 200 ? `${plainBody.slice(0, 200)}…` : plainBody}
                </p>
              )}
            </div>
          )}

          {!keepsake?.photo && !keepsake?.canonEvent && !parsedSong && !entry && !editing && (
            <div className="mb-detail-empty">
              <p className="mb-detail-empty-hand">Nothing pinned here yet.</p>
              <p className="mb-detail-empty-sub">
                Pick a soft tile colour, tuck in a keepsake, or write an entry.
              </p>
            </div>
          )}

          {!appearance.hasEntry && (
            <div className="mb-detail-colour-row">
              <span className="mb-detail-label">Tile colour</span>
              <div className="mb-colour-swatches">
                {MOODS.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    className={`mb-swatch-btn ${keepsake?.colorMood === m.key ? 'active' : ''}`}
                    style={{ backgroundColor: m.color }}
                    title={m.label}
                    onClick={() => handlePickMood(m.key)}
                  >
                    <span className="mb-sr-only">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {editing && (
            <form className="mb-quick-form" onSubmit={handleSaveQuick}>
              <div className="mb-quick-row">
                <label className="mb-quick-label">One-line moment</label>
                <div className="mb-quick-inline">
                  <input
                    type="text"
                    placeholder='e.g. "Got my first internship"'
                    value={eventText}
                    onChange={(e) => setEventText(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-quick-row">
                <label className="mb-quick-label">Song name &amp; Spotify / YouTube link</label>
                {/*<input
                  type="text"
                  placeholder="Song title (optional)"
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                />*/}
                <input
                  type="url"
                  placeholder="https://open.spotify.com/track/..."
                  value={songUrl}
                  onChange={(e) => setSongUrl(e.target.value)}
                />
              </div>

              <div className="mb-quick-row">
                <label className="mb-quick-label">Photo &amp; caption</label>
                <div className="mb-quick-inline">
                  <label className="mb-upload-chip">
                    📷 {uploadingPhoto ? 'Uploading...' : keepsake?.photo ? 'Replace' : 'Add photo'}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      disabled={uploadingPhoto}
                      onChange={handlePhotoPick}
                    />
                  </label>
                  {keepsake?.photo && (
                    <button
                      type="button"
                      className="pg-btn-ghost"
                      disabled={uploadingPhoto}
                      onClick={handleRemovePhoto}
                    >
                      Remove
                    </button>
                  )}
                  <input
                    type="text"
                    placeholder="Short caption..."
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                  />
                </div>
                {photoError && <p className="mb-detail-label">{photoError}</p>}
              </div>

              <div className="mb-quick-actions">
                <button type="button" className="pg-btn-ghost" onClick={() => setEditing(false)}>
                  Cancel
                </button>
                <button type="submit" className="pg-btn-primary">
                  Save keepsake
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="mb-detail-footer">
          {!editing && (
            <button
              type="button"
              className="pg-btn-ghost"
              onClick={() => setEditing(true)}
            >
              {appearance.hasKeepsake ? 'Edit keepsake' : '+ Add keepsake'}
            </button>
          )}
          <button
            type="button"
            className="pg-btn-primary"
            onClick={() => onOpenEntry(dateKey, entry)}
          >
            {appearance.hasEntry ? 'Open entry' : 'Write entry'}
          </button>
        </div>
      </div>
    </div>
  );
}
