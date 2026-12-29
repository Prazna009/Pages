import { useRef, useState } from 'react';
import SettingsCard from './SettingsCard.jsx';

export default function ProfileSettings({
  settings,
  email,
  onUpdate,
  onUploadPhoto,
  onRemovePhoto,
  onNotify,
}) {
  const fileInputRef = useRef(null);
  const [draftName, setDraftName] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const currentName = (settings.displayName || '').trim();
  const displayValue = draftName === null ? settings.displayName || '' : draftName;
  const trimmedDraft = displayValue.trim();
  const isDirty = trimmedDraft !== currentName && trimmedDraft.length > 0;
  const initial = (trimmedDraft || currentName || 'P')[0].toUpperCase();

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please upload an image file (JPG, PNG, or WebP).');
      return;
    }

    try {
      setPhotoError('');
      setUploadingPhoto(true);
      await onUploadPhoto(file);
      onNotify?.('Profile photo updated.');
    } catch (err) {
      setPhotoError(err.message || 'Could not upload that photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleRemovePhoto() {
    try {
      setPhotoError('');
      setUploadingPhoto(true);
      await onRemovePhoto();
      onNotify?.('Profile photo removed.');
    } catch (err) {
      setPhotoError(err.message || 'Could not remove photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  function handleSaveName(e) {
    e.preventDefault();
    if (!isDirty) return;
    onUpdate({ displayName: trimmedDraft });
    setDraftName(null);
    onNotify?.('Display name saved.');
  }

  return (
    <SettingsCard eyebrow="01 · Profile" meta="Shown on Home & sidebar">
      <div className="pg-profile-photo-row">
        <div className="pg-avatar-group">
          <div className="pg-avatar-circle">
            {settings.photo ? (
              <img src={settings.photo} alt="Profile avatar" className="pg-avatar-img" />
            ) : (
              <span>{initial}</span>
            )}
          </div>
          <div>
            <div className="pg-set-row-label">Profile photo</div>
            <p className="pg-set-row-desc">
              {photoError ? (
                <span className="pg-inline-error">{photoError}</span>
              ) : (
                'Resized to 160×160 and saved privately to your account.'
              )}
            </p>
          </div>
        </div>

        <div className="pg-inline-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="pg-sr-only"
            onChange={handlePhotoChange}
          />
          <button
            type="button"
            className="pg-btn pg-btn-secondary"
            disabled={uploadingPhoto}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploadingPhoto ? 'Saving...' : 'Upload'}
          </button>
          {(settings.photo || settings.photoPath) && (
            <button
              type="button"
              className="pg-btn pg-btn-text"
              disabled={uploadingPhoto}
              onClick={handleRemovePhoto}
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <form className="pg-profile-form" onSubmit={handleSaveName}>
        <div className="pg-field">
          <label htmlFor="pg-display-name" className="pg-field-label">
            Display name
          </label>
          <input
            id="pg-display-name"
            type="text"
            className="pg-input"
            value={displayValue}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="Your name"
          />
          <p className="pg-field-hint">Used in Home&apos;s welcome message and sidebar.</p>
        </div>

        <div className="pg-field">
          <label htmlFor="pg-email" className="pg-field-label">
            Email address
          </label>
          <input
            id="pg-email"
            type="email"
            className="pg-input"
            value={email}
            disabled
            readOnly
          />
          <p className="pg-field-hint">Read-only account email.</p>
        </div>

        <div className="pg-form-footer">
          <button type="submit" className="pg-btn pg-btn-primary" disabled={!isDirty}>
            Save
          </button>
        </div>
      </form>
    </SettingsCard>
  );
}
