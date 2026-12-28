import React, { useRef, useState } from 'react';
import api, { isLiveBackendEnabled } from './api.js';
import { Icon } from './ui.jsx';

const APP_THEMES = [
  {
    id: 'royal',
    name: 'Royal Ultramarine',
    desc: 'Classic indigo hero with soft blush accents',
    swatchPrimary: '#142885',
    swatchSecondary: '#1f39b3',
    swatchAccent: '#ffd0df'
  },
  {
    id: 'emerald',
    name: 'Emerald Forest',
    desc: 'Deep evergreen palette with crisp mint highlights',
    swatchPrimary: '#0f5c48',
    swatchSecondary: '#188065',
    swatchAccent: '#c5f0df'
  },
  {
    id: 'plum',
    name: 'Velvet Plum',
    desc: 'Warm royal plum gradient with soft peach accents',
    swatchPrimary: '#5c1c78',
    swatchSecondary: '#852cad',
    swatchAccent: '#ffd7cb'
  }
];

export default function Settings({
  user,
  onUserUpdated,
  defaultPaperSize,
  setDefaultPaperSize,
  appTheme,
  setAppTheme,
  colorMode,
  setColorMode,
  onAccountDataRemoved
}) {
  const [savedMsg, setSavedMsg] = useState('');

  // Profile Picture (PFP) state
  const avatarInputRef = useRef(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState('');

  // Change Email state
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [emailMsg, setEmailMsg] = useState('');
  const [emailError, setEmailError] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Remove Account Data confirmation state
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingData, setDeletingData] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState('');
  const [deleteError, setDeleteError] = useState('');

  function showNotice(msg) {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(''), 2400);
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError('');

    const okTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (okTypes.indexOf((file.type || '').toLowerCase()) === -1) {
      setAvatarError('Please select a PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Profile picture must be 2 MB or smaller.');
      return;
    }

    setAvatarBusy(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/auth/avatar', formData);
      if (onUserUpdated && user) {
        onUserUpdated({
          ...user,
          avatarUrl: res.data.avatarUrl || ''
        });
      }
      showNotice('Profile picture updated');
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setAvatarError(detail || 'Failed to upload profile picture.');
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleAvatarRemove() {
    setAvatarError('');
    setAvatarBusy(true);
    try {
      await api.delete('/auth/avatar');
      if (onUserUpdated && user) {
        onUserUpdated({ ...user, avatarUrl: '' });
      }
      showNotice('Profile picture removed');
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setAvatarError(detail || 'Failed to remove profile picture.');
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handlePaperSizeChange(nextSize) {
    setDefaultPaperSize(nextSize);
    if (!isLiveBackendEnabled()) {
      showNotice('Paper size updated');
      return;
    }
    try {
      await api.put('/auth/settings', { defaultPaperSize: nextSize });
      showNotice('Paper size saved');
    } catch (err) {
      showNotice('Could not save paper size');
    }
  }

  async function handleChangeEmail(e) {
    e.preventDefault();
    setEmailMsg('');
    setEmailError('');

    const trimmed = newEmail.trim();
    if (!trimmed || !emailPassword) {
      setEmailError('Please enter your new email address and current password.');
      return;
    }

    setSavingEmail(true);
    try {
      const res = await api.put('/auth/change-email', {
        newEmail: trimmed,
        currentPassword: emailPassword
      });
      if (onUserUpdated && user) {
        onUserUpdated({
          ...user,
          name: res.data.name || user.name,
          email: res.data.email || trimmed
        });
      }
      setNewEmail('');
      setEmailPassword('');
      setEmailMsg('Email address updated successfully.');
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setEmailError(detail || 'Failed to update email address.');
    } finally {
      setSavingEmail(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordError('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: currentPassword,
        newPassword: newPassword
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg('Password changed successfully.');
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setPasswordError(detail || 'Failed to change password.');
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleConfirmRemoveData() {
    setDeleteError('');
    setDeleteMsg('');
    setDeletingData(true);
    try {
      if (isLiveBackendEnabled()) {
        await api.delete('/auth/account-data');
      }
      if (onAccountDataRemoved) {
        onAccountDataRemoved();
      }
      setConfirmDeleteOpen(false);
      setDeleteMsg('All saved profile data, resumes, and reports have been removed.');
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setDeleteError(detail || 'Failed to remove account data.');
    } finally {
      setDeletingData(false);
    }
  }

  const isDark = colorMode === 'dark';

  return (
    <div className="st-workspace">
      <div className="page-header">
        <div>
          <h1>Account Settings</h1>
          <p>
            Manage your email, password, app theme, light/dark mode, and account data.
          </p>
        </div>
        {savedMsg && <span className="sync-badge">{savedMsg}</span>}
      </div>

      <div className="st-grid">
        {/* Account Overview & Defaults */}
        <section className="pf-card">
          <h3>Account</h3>
          <div className="st-account-row">
            <div className="st-avatar">
              {user && user.avatarUrl ? (
                <img src={user.avatarUrl} alt="Profile picture" />
              ) : (
                (user && user.name ? user.name[0] : 'U').toUpperCase()
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <strong>{user ? user.name : 'Guest'}</strong>
              <span>{user ? user.email : 'Not signed in'}</span>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style={{ display: 'none' }}
                onChange={handleAvatarUpload}
              />
              <div className="st-avatar-actions">
                <button
                  type="button"
                  className="rb-subtle-btn"
                  onClick={() => avatarInputRef.current && avatarInputRef.current.click()}
                  disabled={avatarBusy}
                >
                  <Icon name="upload" size={15} />
                  <span>{avatarBusy ? 'Saving...' : user && user.avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
                </button>
                {user && user.avatarUrl && (
                  <button
                    type="button"
                    className="inline-danger-btn"
                    onClick={handleAvatarRemove}
                    disabled={avatarBusy}
                  >
                    Remove
                  </button>
                )}
              </div>
              {avatarError && <div className="form-error" style={{ marginTop: '8px' }}>{avatarError}</div>}
            </div>
          </div>

          <div className="sg-field" style={{ marginTop: '20px' }}>
            <span>Default Paper Format</span>
            <div className="rb-paper-toggle">
              <button
                type="button"
                className={defaultPaperSize === 'Letter' ? 'active' : ''}
                onClick={() => handlePaperSizeChange('Letter')}
              >
                US Letter (8.5 × 11 in)
              </button>
              <button
                type="button"
                className={defaultPaperSize === 'A4' ? 'active' : ''}
                onClick={() => handlePaperSizeChange('A4')}
              >
                ISO A4 (210 × 297 mm)
              </button>
            </div>
          </div>
        </section>

        {/* Appearance: Segmented Light/Dark Slider + 3 App Themes */}
        <section className="pf-card">
          <h3>Appearance &amp; Theme</h3>

          <div className="st-mode-row">
            <div className="st-mode-copy">
              <strong>Color Mode</strong>
              <span>Switch between Light Mode and Dark Mode</span>
            </div>
            <div
              className={'st-mode-segmented ' + (isDark ? 'is-dark' : 'is-light')}
              role="group"
              aria-label="Color mode"
            >
              <div className="st-mode-pill" aria-hidden="true" />
              <button
                type="button"
                className={!isDark ? 'active' : ''}
                onClick={() => setColorMode('light')}
                aria-pressed={!isDark}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
                <span>Light</span>
              </button>
              <button
                type="button"
                className={isDark ? 'active' : ''}
                onClick={() => setColorMode('dark')}
                aria-pressed={isDark}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="sg-field" style={{ marginTop: '18px' }}>
            <span>App Theme</span>
            <div className="st-theme-grid">
              {APP_THEMES.map(function (t) {
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={appTheme === t.id ? 'st-theme-card active' : 'st-theme-card'}
                    onClick={() => {
                      setAppTheme(t.id);
                      showNotice('Theme changed to ' + t.name);
                    }}
                  >
                    <div className="st-theme-swatches">
                      <span style={{ background: t.swatchPrimary }} />
                      <span style={{ background: t.swatchSecondary }} />
                      <span style={{ background: t.swatchAccent }} />
                    </div>
                    <strong>{t.name}</strong>
                    <span>{t.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Change Email Address */}
        <section className="pf-card">
          <h3>Change Email Address</h3>
          <form onSubmit={handleChangeEmail} className="st-form">
            <label className="sg-field">
              <span>Current Email</span>
              <input type="email" value={user ? user.email : ''} disabled />
            </label>

            <label className="sg-field">
              <span>New Email Address</span>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="you@newdomain.com"
              />
            </label>

            <label className="sg-field">
              <span>Confirm with Current Password</span>
              <input
                type="password"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                placeholder="Enter your current password"
              />
            </label>

            {emailError && <div className="form-error">{emailError}</div>}
            {emailMsg && <span className="sync-badge">{emailMsg}</span>}

            <button
              type="submit"
              className="primary-royal-btn compact"
              disabled={savingEmail}
            >
              <Icon name="check" size={17} />
              <span>{savingEmail ? 'Updating...' : 'Update Email Address'}</span>
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="pf-card">
          <h3>Change Password</h3>
          <form onSubmit={handleChangePassword} className="st-form">
            <label className="sg-field">
              <span>Current Password</span>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter your current password"
              />
            </label>

            <label className="sg-field">
              <span>New Password</span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </label>

            <label className="sg-field">
              <span>Confirm New Password</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
              />
            </label>

            {passwordError && <div className="form-error">{passwordError}</div>}
            {passwordMsg && <span className="sync-badge">{passwordMsg}</span>}

            <button
              type="submit"
              className="primary-royal-btn compact"
              disabled={savingPassword}
            >
              <Icon name="check" size={17} />
              <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
            </button>
          </form>
        </section>

        {/* Remove Account Data */}
        <section className="pf-card st-danger-card">
          <h3>Account Data</h3>
          <p className="st-muted">
            Permanently remove your saved profile details, resumes, and job match reports from your
            account. Your login email and password will remain active.
          </p>

          {deleteError && <div className="form-error" style={{ marginBottom: '12px' }}>{deleteError}</div>}
          {deleteMsg && (
            <div style={{ marginBottom: '12px' }}>
              <span className="sync-badge">{deleteMsg}</span>
            </div>
          )}

          {!confirmDeleteOpen ? (
            <button
              type="button"
              className="danger-outline-btn"
              onClick={() => {
                setDeleteMsg('');
                setDeleteError('');
                setConfirmDeleteOpen(true);
              }}
            >
              <Icon name="trash" size={16} />
              <span>Remove Account Data</span>
            </button>
          ) : (
            <div className="st-confirm-row">
              <span>This cannot be undone. Remove all saved resumes, profile, and reports?</span>
              <div className="st-confirm-actions">
                <button
                  type="button"
                  className="rb-subtle-btn"
                  onClick={() => setConfirmDeleteOpen(false)}
                  disabled={deletingData}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="danger-solid-btn"
                  onClick={handleConfirmRemoveData}
                  disabled={deletingData}
                >
                  {deletingData ? 'Removing...' : 'Confirm Remove'}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
