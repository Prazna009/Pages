import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../config/supabaseClient.js';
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
  const {
    settings,
    updateSettings,
    uploadProfilePhoto,
    removeProfilePhoto,
    flushPendingSaves,
    resetAllLocalData,
  } = useKeepsakes();

  const [toast, setToast] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [resetError, setResetError] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const accountEmail = user?.email || '';
  const greetingName = settings.displayName?.trim() || 'your';

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key !== 'Escape') return;
      if (showResetModal && !sendingReset) setShowResetModal(false);
      if (showDeleteModal && !deletingAccount) setShowDeleteModal(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showResetModal, showDeleteModal, sendingReset, deletingAccount]);

  async function handleSendResetLink() {
    if (!accountEmail) {
      setResetError('No email address found for this account.');
      return;
    }

    try {
      setResetError('');
      setSendingReset(true);

      const { error } = await supabase.auth.resetPasswordForEmail(accountEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setShowResetModal(false);
      setToast(`Password reset email sent to ${accountEmail}.`);
    } catch (err) {
      setResetError(err.message || 'Could not send reset email. Please try again.');
    } finally {
      setSendingReset(false);
    }
  }

  function handleOpenResetForm() {
    setResetError('');
    setShowResetModal(false);
    navigate('/reset-password');
  }

  async function handleLogout() {
    await flushPendingSaves();
    await logout();
    navigate('/login');
  }

  function handleOpenDeleteModal() {
    setDeleteConfirmText('');
    setDeleteError('');
    setShowDeleteModal(true);
  }

  async function handleConfirmDelete(e) {
    e.preventDefault();
    if (deleteConfirmText.trim() !== 'DELETE' || deletingAccount) return;

    try {
      setDeleteError('');
      setDeletingAccount(true);

      const { data, error } = await supabase.functions.invoke('delete-account');
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      resetAllLocalData();
      clearEntries();
      await logout();
      navigate('/login');
    } catch (err) {
      setDeleteError(
        err.message ||
          'Could not delete your account. Make sure the delete-account Edge Function is deployed.'
      );
    } finally {
      setDeletingAccount(false);
    }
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
          onUploadPhoto={uploadProfilePhoto}
          onRemovePhoto={removeProfilePhoto}
          onNotify={setToast}
        />

        <AppearanceSettings settings={settings} onUpdate={updateSettings} />

        <WritingSettings settings={settings} onUpdate={updateSettings} />

        <SettingsCard eyebrow="04 · Account" meta="Password & session">
          <SettingRow
            label="Reset password"
            description="Email yourself a password reset link or update your password now."
            bordered
          >
            <button
              type="button"
              className="pg-btn pg-btn-secondary"
              onClick={() => {
                setResetError('');
                setShowResetModal(true);
              }}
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
                Permanently remove your account, journal entries, keepsakes, and photos. This cannot be undone.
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
          onClick={() => !sendingReset && setShowResetModal(false)}
        >
          <div className="pg-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 id="pg-reset-title" className="pg-modal-title">
              Reset password
            </h3>
            <p className="pg-modal-desc">
              We&apos;ll send a password reset link to <strong>{accountEmail}</strong>. You can also jump straight to the reset page while signed in.
            </p>
            {resetError && <p className="pg-modal-desc pg-inline-error">{resetError}</p>}
            <div className="pg-modal-actions">
              <button
                type="button"
                className="pg-btn pg-btn-text"
                disabled={sendingReset}
                onClick={() => setShowResetModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="pg-btn pg-btn-secondary"
                disabled={sendingReset}
                onClick={handleOpenResetForm}
              >
                Open reset page
              </button>
              <button
                type="button"
                className="pg-btn pg-btn-primary"
                disabled={sendingReset}
                onClick={handleSendResetLink}
              >
                {sendingReset ? 'Sending...' : 'Send reset link'}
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
          onClick={() => !deletingAccount && setShowDeleteModal(false)}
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
              This permanently deletes your account, entries, keepsakes, sticky notes, and stored photos. Type <strong>DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              className="pg-input"
              placeholder="Type DELETE"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              disabled={deletingAccount}
              autoFocus
            />
            {deleteError && <p className="pg-modal-desc pg-inline-error">{deleteError}</p>}
            <div className="pg-modal-actions">
              <button
                type="button"
                className="pg-btn pg-btn-secondary"
                disabled={deletingAccount}
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="pg-btn pg-btn-danger"
                disabled={deleteConfirmText.trim() !== 'DELETE' || deletingAccount}
              >
                {deletingAccount ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
