import { useRef, useState } from 'react';
import { MOODS } from '../../constants/moods.js';
import { formatShortDate, parseSongUrl } from '../../utils/moodboard.js';
import './Keepsake.css';

/** One-line highlight / celebration input (clean editorial underline) */
export function CanonSlot({ value, onChange }) {
  return (
    <div className="pin-field">
      <div className="pin-field-head">
        <label className="pin-field-label" htmlFor="today-moment-input">
          <span aria-hidden="true">⭐</span> One-line moment
        </label>
      </div>

      <input
        id="today-moment-input"
        type="text"
        className="pin-underline-input pin-serif-input"
        placeholder="e.g. Got my first internship"
        value={value}
        onChange={(e) => onChange({ canonEvent: e.target.value })}
      />
    </div>
  );
}

/** Tall 4:5 polaroid-feel photo dropzone (drag & drop or tap to upload) */
export function PhotoSlot({ photo, caption, onChange, onUploadPhoto, onRemovePhoto }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const inputRef = useRef(null);

  async function applyFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    try {
      setUploadError('');
      setUploading(true);
      await onUploadPhoto(file);
    } catch (err) {
      setUploadError(err.message || 'Could not upload photo.');
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    try {
      setUploadError('');
      setUploading(true);
      await onRemovePhoto();
    } catch (err) {
      setUploadError(err.message || 'Could not remove photo.');
    } finally {
      setUploading(false);
    }
  }

  if (photo) {
    return (
      <div className="pin-photo-filled">
        <div className="pin-photo-frame">
          <img src={photo} alt={caption || 'Pic of the day'} className="pin-photo-img" />
          <button
            type="button"
            className="pin-photo-remove"
            onClick={handleRemove}
            disabled={uploading}
            title="Remove photo"
            aria-label="Remove photo"
          >
            ✕
          </button>
        </div>
        <input
          type="text"
          className="pin-underline-input pin-caption-input"
          placeholder="Add a short caption…"
          value={caption}
          onChange={(e) => onChange({ photoCaption: e.target.value })}
        />
        {uploadError && <p className="pin-link-note">{uploadError}</p>}
      </div>
    );
  }

  return (
    <div
      className={`pin-dropzone ${dragging ? 'dragging' : ''}`}
      role="button"
      tabIndex={0}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        applyFile(e.dataTransfer.files?.[0]);
      }}
      onClick={() => !uploading && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !uploading) inputRef.current?.click();
      }}
    >
      <span className="pin-drop-emoji" aria-hidden="true">
        📷
      </span>
      <span className="pin-drop-title">{uploading ? 'Uploading...' : 'Pic of the day'}</span>
      <span className="pin-drop-hint">
        {uploadError || 'Drop or tap to add'}
      </span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          applyFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}

/** Spotify / YouTube link input only (no song title field) */
export function SongSlot({ songUrl, onChange }) {
  const parsed = parseSongUrl(songUrl);

  return (
    <div className="pin-field">
      <div className="pin-field-head">
        <label className="pin-field-label" htmlFor="today-song-input">
          <span aria-hidden="true">🎵</span> Song link
        </label>
        {songUrl && (
          <button
            type="button"
            className="pin-clear-link"
            onClick={() => onChange({ songUrl: '' })}
          >
            Clear
          </button>
        )}
      </div>

      <input
        id="today-song-input"
        type="url"
        className="pin-underline-input"
        placeholder="Paste a Spotify or YouTube link…"
        value={songUrl}
        onChange={(e) => onChange({ songUrl: e.target.value })}
      />

      {parsed?.embedUrl && (
        <div className="pin-embed-wrap">
          <iframe
            title="Song preview"
            src={parsed.embedUrl}
            className={
              parsed.provider === 'spotify' ? 'pin-iframe spotify' : 'pin-iframe youtube'
            }
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      )}

      {songUrl && parsed && !parsed.embedUrl && (
        <p className="pin-link-note">
          Saved link ({parsed.label}). Paste a Spotify track or YouTube video URL to preview.
        </p>
      )}
    </div>
  );
}

/**
 * Open editorial "Today's pin" section on Home.
 * Feeds directly into the Moodboard for the matching date.
 */
export default function Keepsake({
  dateKey,
  keepsake,
  hasEntryToday,
  settings,
  onUpdate,
  onUploadPhoto,
  onRemovePhoto,
}) {
  const current = keepsake || {
    date: dateKey,
    photo: '',
    photoCaption: '',
    songUrl: '',
    canonEvent: '',
    colorMood: '',
  };

  function handlePatch(patch) {
    onUpdate(dateKey, patch);
  }

  const showRightFields = settings.showCanonSlot || settings.showSongSlot;

  return (
    <section className="pin-section" aria-label="Today's pin">
      <div className="pin-layout">
        {/* Left calm intro column */}
        <div className="pin-intro">
          <p className="pin-eyebrow">{formatShortDate(dateKey)}</p>
          <h2 className="pin-heading">Today’s pin</h2>
          <p className="pin-desc">
            Add one photo, a short highlight, or a song link — even on days you don’t feel like writing. It appears on your Moodboard automatically.
          </p>
        </div>

        {/* Right open editorial inputs */}
        <div className={`pin-body ${settings.showPhotoSlot && showRightFields ? 'has-both' : 'single'}`}>
          {settings.showPhotoSlot && (
            <PhotoSlot
              photo={current.photo || ''}
              caption={current.photoCaption || ''}
              onChange={handlePatch}
              onUploadPhoto={(file) => onUploadPhoto(dateKey, file)}
              onRemovePhoto={() => onRemovePhoto(dateKey)}
            />
          )}

          <div className="pin-fields-col">
            {settings.showCanonSlot && (
              <CanonSlot
                value={current.canonEvent || ''}
                onChange={handlePatch}
              />
            )}

            {settings.showSongSlot && (
              <SongSlot
                songUrl={current.songUrl || ''}
                onChange={handlePatch}
              />
            )}

            <div className="pin-colour-row">
              <span className="pin-colour-label">
                {hasEntryToday
                  ? 'Today’s tile uses your entry mood colour'
                  : 'Optional day colour'}
              </span>

              {!hasEntryToday && (
                <div className="pin-swatches">
                  {MOODS.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      className={`pin-swatch ${current.colorMood === m.key ? 'active' : ''}`}
                      style={{ backgroundColor: m.color }}
                      title={m.label}
                      onClick={() =>
                        handlePatch({
                          colorMood: current.colorMood === m.key ? '' : m.key,
                        })
                      }
                    >
                      <span className="pin-sr-only">{m.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
