import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useEntries } from '../../context/EntriesContext.jsx';
import { useKeepsakes } from '../../context/KeepsakeContext.jsx';
import SettingsCard from './components/SettingsCard.jsx';
import SettingRow from './components/SettingRow.jsx';
import ProfileSettings from './components/ProfileSettings.jsx';
import AppearanceSettings from './components/AppearanceSettings.jsx';
import WritingSettings from './components/WritingSettings.jsx';
import './SettingsPage.css';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { clearEntries } = useEntries();
  const { settings, updateSettings, resetAllLocalData } = useKeepsakes();

  const [toast, setToast] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const accountEmail = user?.email || 'user@example.com';
  const greetingName = settings.displayName?.trim() || 'your';

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key !== 'Escape') return;
      if (showResetModal) setShowResetModal(false);
      if (showDeleteModal) setShowDeleteModal(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showResetModal, showDeleteModal]);

  function handleSendResetLink() {
    setShowResetModal(false);
    setToast(`Reset instructions prepared for ${accountEmail}.`);
  }

  function handleOpenResetForm() {
    setShowResetModal(false);
    navigate('/reset-password');
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function handleOpenDeleteModal() {
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  }

  function handleConfirmDelete(e) {
    e.preventDefault();
    if (deleteConfirmText.trim() !== 'DELETE') return;
    resetAllLocalData();
    clearEntries();
    logout();
    navigate('/login');
  }

  return (
    <div className="pg-settings-page">
      <div className="pg-settings-wrap">
        <header className="pg-settings-header">
          <div className="pg-settings-title-row">
            <h1 className="pg-settings-title">Settings</h1>
            <span className="pg-home-preview-pill">
              <span
                className="pg-home-preview-dot"
                style={{ backgroundColor: settings.calmColor }}
                aria-hidden="true"
              />
              <span>
                Home:{' '}
                <strong>
                  {settings.displayName?.trim()
                    ? `${greetingName}’s journal`
                    : 'your journal'}
                </strong>
              </span>
            </span>
          </div>
          <p className="pg-settings-subtitle">Make Pages feel like yours.</p>
        </header>

        <ProfileSettings
          settings={settings}
          email={accountEmail}
          onUpdate={updateSettings}
          onNotify={setToast}
        />

        <AppearanceSettings settings={settings} onUpdate={updateSettings} />

        <WritingSettings settings={settings} onUpdate={updateSettings} />

        <SettingsCard eyebrow="04 · Account" meta="Password & session">
          <SettingRow
            label="Reset password"
            description="Send a reset link or jump straight to the password reset page."
            bordered
          >
            <button
              type="button"
              className="pg-btn pg-btn-secondary"
              onClick={() => setShowResetModal(true)}
            >
              Reset password
            </button>
          </SettingRow>

          <SettingRow
            label="Log out"
            description="Sign out of your account on this device."
          >
            <button
              type="button"
              className="pg-btn pg-btn-secondary"
              onClick={handleLogout}
            >
              Log out
            </button>
          </SettingRow>
        </SettingsCard>

        <SettingsCard variant="danger">
          <div className="pg-danger-row">
            <div className="pg-set-row-copy">
              <div className="pg-danger-title">Delete account</div>
              <p className="pg-set-row-desc">
                Permanently remove your local account data, keepsakes, and preferences. This cannot be undone.
              </p>
            </div>
            <button
              type="button"
              className="pg-btn pg-btn-danger"
              onClick={handleOpenDeleteModal}
            >
              Delete account
            </button>
          </div>
        </SettingsCard>
      </div>

      {toast && (
        <div className="pg-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {showResetModal && (
        <div
          className="pg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pg-reset-title"
          onClick={() => setShowResetModal(false)}
        >
          <div className="pg-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 id="pg-reset-title" className="pg-modal-title">
              Reset password
            </h3>
            <p className="pg-modal-desc">
              A reset link will be wired to Supabase for <strong>{accountEmail}</strong>. For now, you can preview the confirmation toast or open the reset password page.
            </p>
            <div className="pg-modal-actions">
              <button
                type="button"
                className="pg-btn pg-btn-text"
                onClick={() => setShowResetModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="pg-btn pg-btn-secondary"
                onClick={handleOpenResetForm}
              >
                Open reset page
              </button>
              <button
                type="button"
                className="pg-btn pg-btn-primary"
                onClick={handleSendResetLink}
              >
                Send reset link
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div
          className="pg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pg-delete-title"
          onClick={() => setShowDeleteModal(false)}
        >
          <form
            className="pg-modal-card"
            onSubmit={handleConfirmDelete}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="pg-delete-title" className="pg-modal-title is-danger">
              Delete your account?
            </h3>
            <p className="pg-modal-desc">
              This clears your locally saved keepsakes, notes, drafts, and settings and signs you out. Type <strong>DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              className="pg-input"
              placeholder="Type DELETE"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              autoFocus
            />
            <div className="pg-modal-actions">
              <button
                type="button"
                className="pg-btn pg-btn-secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="pg-btn pg-btn-danger"
                disabled={deleteConfirmText.trim() !== 'DELETE'}
              >
                Delete permanently
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
