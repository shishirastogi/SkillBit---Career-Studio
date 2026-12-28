import React, { useEffect, useRef, useState } from 'react';
import api, { getActiveAuthToken, isLiveBackendEnabled } from './api.js';
import { DEFAULT_PROFILE, INITIAL_RESUMES } from './data.js';
import Hero from './Hero.jsx';
import Login from './Login.jsx';
import Profile from './Profile.jsx';
import ResumeBuilder from './ResumeBuilder.jsx';
import Settings from './Settings.jsx';
import SkillGap from './SkillGap.jsx';
import { Icon, SkillBitLogo } from './ui.jsx';

const EMPTY_PROFILE = {
  fullName: '',
  headline: '',
  email: '',
  phone: '',
  location: '',
  website: '',
  linkedin: '',
  github: '',
  summary: '',
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: [],
  achievements: [],
  languages: [],
  volunteering: [],
  publications: []
};

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

function readStoredAuthUser() {
  try {
    const sessionRaw = sessionStorage.getItem('skillbit_user');
    if (sessionRaw) {
      return JSON.parse(sessionRaw);
    }
    const untilRaw = localStorage.getItem('skillbit_stay_signed_in_until');
    if (untilRaw) {
      const untilMs = Number(untilRaw);
      if (!Number.isNaN(untilMs) && Date.now() > untilMs) {
        localStorage.removeItem('skillbit_user');
        localStorage.removeItem('skillbit_token');
        localStorage.removeItem('skillbit_stay_signed_in_until');
        return null;
      }
    }
    const localRaw = localStorage.getItem('skillbit_user');
    if (!localRaw) return null;
    return JSON.parse(localRaw);
  } catch (err) {
    return null;
  }
}

function clearStoredAuth() {
  sessionStorage.removeItem('skillbit_user');
  sessionStorage.removeItem('skillbit_token');
  localStorage.removeItem('skillbit_user');
  localStorage.removeItem('skillbit_token');
  localStorage.removeItem('skillbit_stay_signed_in_until');
}

function persistAuthUser(userObj, persistent) {
  const safeUser = {
    name: userObj.name,
    email: userObj.email,
    token: userObj.token,
    avatarUrl: userObj.avatarUrl || ''
  };
  if (persistent) {
    sessionStorage.removeItem('skillbit_user');
    sessionStorage.removeItem('skillbit_token');
    localStorage.setItem('skillbit_user', JSON.stringify(safeUser));
    if (userObj.token) {
      localStorage.setItem('skillbit_token', userObj.token);
    }
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    localStorage.setItem('skillbit_stay_signed_in_until', String(Date.now() + thirtyDaysMs));
  } else {
    localStorage.removeItem('skillbit_user');
    localStorage.removeItem('skillbit_token');
    localStorage.removeItem('skillbit_stay_signed_in_until');
    sessionStorage.setItem('skillbit_user', JSON.stringify(safeUser));
    if (userObj.token) {
      sessionStorage.setItem('skillbit_token', userObj.token);
    }
  }
}

export default function App() {
  const liveMode = isLiveBackendEnabled();

  const [user, setUser] = useState(() => readStoredAuthUser());
  // 'hero' | 'login' | 'resume' | 'analysis' | 'profile' | 'settings'
  const [activeView, setActiveView] = useState('hero');
  const [viewPhase, setViewPhase] = useState('enter'); // 'enter' | 'exit'
  const [postLoginTarget, setPostLoginTarget] = useState('resume');
  const [googleError, setGoogleError] = useState('');
  const [showStaySignedInModal, setShowStaySignedInModal] = useState(false);
  const [savingSessionChoice, setSavingSessionChoice] = useState(false);
  const transitionTimerRef = useRef(null);

  // Animated top-right dropdown state
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Shared persistent state across tabs (real PostgreSQL data in Live Mode)
  const [profile, setProfile] = useState(() =>
    liveMode ? EMPTY_PROFILE : readStoredJson('skillbit_profile', DEFAULT_PROFILE)
  );
  const [resumes, setResumes] = useState(() =>
    liveMode ? [] : readStoredJson('skillbit_resumes', INITIAL_RESUMES)
  );
  const [reports, setReports] = useState(() =>
    liveMode ? [] : readStoredJson('skillbit_reports', [])
  );
  const [defaultPaperSize, setDefaultPaperSize] = useState(
    () => localStorage.getItem('skillbit_paper_size') || 'Letter'
  );
  const [appTheme, setAppTheme] = useState(
    () => localStorage.getItem('skillbit_theme') || 'royal'
  );
  const [colorMode, setColorMode] = useState(
    () => localStorage.getItem('skillbit_mode') || 'light'
  );
  const [workspaceLoading, setWorkspaceLoading] = useState(false);

  // Apply selected app theme and light/dark mode globally on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appTheme);
    localStorage.setItem('skillbit_theme', appTheme);
  }, [appTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-mode', colorMode);
    localStorage.setItem('skillbit_mode', colorMode);
  }, [colorMode]);

  async function loadLiveWorkspace(tokenOverride) {
    if (!isLiveBackendEnabled()) return false;
    const token = tokenOverride || getActiveAuthToken();
    if (!token) return false;

    setWorkspaceLoading(true);
    try {
      const headers = { Authorization: 'Bearer ' + token };
      const meRes = await api.get('/auth/me', { headers });
      const verifiedUser = {
        name: meRes.data.name || 'User',
        email: meRes.data.email || '',
        avatarUrl: meRes.data.avatarUrl || '',
        token: token
      };
      setUser(verifiedUser);
      const isPersistent = Boolean(localStorage.getItem('skillbit_stay_signed_in_until'));
      persistAuthUser(verifiedUser, isPersistent);
      if (meRes.data.defaultPaperSize) {
        setDefaultPaperSize(meRes.data.defaultPaperSize);
        localStorage.setItem('skillbit_paper_size', meRes.data.defaultPaperSize);
      }

      const [profRes, resListRes, reportsRes] = await Promise.all([
        api.get('/profile', { headers }),
        api.get('/resumes', { headers }),
        api.get('/skill-gap/reports', { headers })
      ]);

      setProfile(profRes.data || EMPTY_PROFILE);
      setResumes(Array.isArray(resListRes.data) ? resListRes.data : []);
      setReports(Array.isArray(reportsRes.data) ? reportsRes.data : []);
      return true;
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setUser(null);
        setProfile(EMPTY_PROFILE);
        setResumes([]);
        setReports([]);
        clearStoredAuth();
      }
      return false;
    } finally {
      setWorkspaceLoading(false);
    }
  }

  // Clean up any pending view transition timer on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  function transitionToView(nextView) {
    setMenuOpen(false);
    if (nextView === activeView) return;
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    setViewPhase('exit');
    transitionTimerRef.current = setTimeout(() => {
      setActiveView(nextView);
      window.scrollTo({ top: 0, behavior: 'instant' });
      setViewPhase('enter');
      transitionTimerRef.current = null;
    }, 160);
  }

  // Handle #google_token / ?google_error returned by FastAPI Google OAuth callback, and hydrate session
  useEffect(() => {
    const hash = window.location.hash || '';
    const params = new URLSearchParams(window.location.search || '');
    const oauthErr = params.get('google_error');

    if (oauthErr) {
      setGoogleError(oauthErr);
      setActiveView('login');
      window.history.replaceState(null, '', window.location.pathname);
      return;
    }

    if (hash.indexOf('#google_token=') === 0) {
      const token = decodeURIComponent(hash.replace('#google_token=', ''));
      if (token) {
        // Store temporarily in sessionStorage until user answers "Stay signed in?"
        persistAuthUser({ name: 'Google User', email: 'Authenticated via Google', token: token }, false);
        window.history.replaceState(null, '', window.location.pathname);
        if (isLiveBackendEnabled()) {
          loadLiveWorkspace(token).then((ok) => {
            if (ok) {
              setActiveView('resume');
              setShowStaySignedInModal(true);
            } else {
              clearStoredAuth();
              setGoogleError('Google sign-in token could not be verified.');
              setActiveView('login');
            }
          });
        } else {
          const signedIn = {
            name: 'Google User',
            email: 'Authenticated via Google',
            token: token
          };
          setUser(signedIn);
          setActiveView('resume');
          setShowStaySignedInModal(true);
        }
        return;
      }
    }

    if (isLiveBackendEnabled() && getActiveAuthToken()) {
      loadLiveWorkspace();
    }
  }, []);

  // Only persist workspace data to localStorage when using Local Mode
  useEffect(() => {
    if (!isLiveBackendEnabled()) {
      localStorage.setItem('skillbit_profile', JSON.stringify(profile));
    }
  }, [profile]);

  useEffect(() => {
    if (!isLiveBackendEnabled()) {
      localStorage.setItem('skillbit_resumes', JSON.stringify(resumes));
    }
  }, [resumes]);

  useEffect(() => {
    if (!isLiveBackendEnabled()) {
      localStorage.setItem('skillbit_reports', JSON.stringify(reports));
    }
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('skillbit_paper_size', defaultPaperSize);
  }, [defaultPaperSize]);

  // Close top-right dropdown when clicking outside
  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function navigateToSection(section) {
    transitionToView(section);
  }

  function handleHeroCta() {
    if (user) {
      transitionToView('resume');
    } else {
      setPostLoginTarget('resume');
      setGoogleError('');
      transitionToView('login');
    }
  }

  function handleOpenLogin() {
    setPostLoginTarget('resume');
    setGoogleError('');
    transitionToView('login');
  }

  async function handleAuthSuccess(loggedUser) {
    setGoogleError('');
    setUser(loggedUser);
    // Default safely to session-only storage until user answers the "Stay signed in?" prompt
    persistAuthUser(loggedUser, false);
    if (isLiveBackendEnabled() && loggedUser.token) {
      await loadLiveWorkspace(loggedUser.token);
    }
    transitionToView(postLoginTarget || 'resume');
    setShowStaySignedInModal(true);
  }

  async function handleSessionPreferenceChoice(staySignedIn) {
    if (!user) {
      setShowStaySignedInModal(false);
      return;
    }

    setSavingSessionChoice(true);
    try {
      let updatedToken = user.token || getActiveAuthToken() || '';
      if (isLiveBackendEnabled() && updatedToken) {
        const res = await api.post(
          '/auth/session-preference',
          { staySignedIn: staySignedIn },
          { headers: { Authorization: 'Bearer ' + updatedToken } }
        );
        if (res.data && res.data.access_token) {
          updatedToken = res.data.access_token;
        }
      }
      const nextUser = { ...user, token: updatedToken };
      setUser(nextUser);
      persistAuthUser(nextUser, staySignedIn);
    } catch (err) {
      // Fallback: apply chosen browser storage mode cleanly
      persistAuthUser(user, staySignedIn);
    } finally {
      setSavingSessionChoice(false);
      setShowStaySignedInModal(false);
    }
  }

  function handleLogout() {
    setUser(null);
    setGoogleError('');
    setShowStaySignedInModal(false);
    clearStoredAuth();
    if (isLiveBackendEnabled()) {
      setProfile(EMPTY_PROFILE);
      setResumes([]);
      setReports([]);
    }
    transitionToView('hero');
  }

  function handleAccountDataRemoved() {
    setProfile({ ...EMPTY_PROFILE, fullName: (user && user.name) || '', email: (user && user.email) || '' });
    setResumes([]);
    setReports([]);
    localStorage.removeItem('skillbit_profile');
    localStorage.removeItem('skillbit_resumes');
    localStorage.removeItem('skillbit_reports');
  }

  const isHero = activeView === 'hero';
  const isLogin = activeView === 'login';
  const isResumeView = activeView === 'resume';

  const sectionLabelMap = {
    analysis: 'Job Analysis',
    resume: 'Resume Builder',
    profile: 'User Profile',
    settings: 'Account Settings'
  };

  return (
    <div className={'app-root ' + (isResumeView ? 'theme-neutral' : '')}>
      {/* Fixed/Sticky Top Navigation Bar (hidden only on Login screen) */}
      {!isLogin && (
        <header
          className={
            'top-nav no-print ' +
            (isHero ? 'nav-hero' : isResumeView ? 'nav-neutral' : 'nav-light')
          }
        >
          <button
            type="button"
            className="nav-brand-btn"
            onClick={() => transitionToView('hero')}
            aria-label="SkillBit Home"
          >
            <SkillBitLogo theme={isHero || colorMode === 'dark' ? 'dark' : 'light'} size={34} />
          </button>

          <div className="nav-right">
            {!user ? (
              <button
                type="button"
                className={isHero ? 'hero-login-btn' : 'primary-royal-btn compact'}
                onClick={handleOpenLogin}
              >
                Log In
              </button>
            ) : (
              <div className="nav-dropdown-anchor" ref={dropdownRef}>
                <button
                  type="button"
                  className={
                    'nav-menu-trigger ' +
                    (isHero ? 'on-dark ' : '') +
                    (menuOpen ? 'open' : '')
                  }
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span className="nav-user-dot">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="" className="nav-user-img" />
                    ) : (
                      (user.name || 'U')[0].toUpperCase()
                    )}
                  </span>
                  <span className="nav-current-label">
                    {sectionLabelMap[activeView] || 'Workspace'}
                  </span>
                  <span className={'nav-chevron ' + (menuOpen ? 'rotated' : '')}>
                    <Icon name="chevronDown" size={16} />
                  </span>
                </button>

                {/* Animated Top-Right Dropdown with Exact 5 Options */}
                <div
                  className={
                    'nav-dropdown-panel ' +
                    (isHero ? 'on-dark ' : '') +
                    (menuOpen ? 'is-open' : 'is-closed')
                  }
                  role="menu"
                >
                  <div className="nav-dropdown-header">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>

                  <div className="nav-dropdown-list">
                    <button
                      type="button"
                      role="menuitem"
                      className={activeView === 'analysis' ? 'active' : ''}
                      onClick={() => navigateToSection('analysis')}
                    >
                      <Icon name="analysis" size={18} />
                      <span>Job Analysis</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className={activeView === 'resume' ? 'active' : ''}
                      onClick={() => navigateToSection('resume')}
                    >
                      <Icon name="resume" size={18} />
                      <span>Resume Builder</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className={activeView === 'profile' ? 'active' : ''}
                      onClick={() => navigateToSection('profile')}
                    >
                      <Icon name="profile" size={18} />
                      <span>User Profile</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className={activeView === 'settings' ? 'active' : ''}
                      onClick={() => navigateToSection('settings')}
                    >
                      <Icon name="settings" size={18} />
                      <span>Account Settings</span>
                    </button>

                    <div className="nav-dropdown-sep" />

                    <button
                      type="button"
                      role="menuitem"
                      className="logout-item"
                      onClick={handleLogout}
                    >
                      <Icon name="logout" size={18} />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>
      )}

      {/* Smooth Animated View Switcher */}
      <main
        key={activeView}
        className={
          'view-transition-stage ' +
          (viewPhase === 'exit' ? 'is-exiting' : 'is-entering')
        }
      >
        {activeView === 'hero' && (
          <Hero isLoggedIn={Boolean(user)} onPrimaryCta={handleHeroCta} />
        )}

        {activeView === 'login' && (
          <Login
            initialError={googleError}
            onSuccess={handleAuthSuccess}
            onBack={() => {
              setGoogleError('');
              transitionToView('hero');
            }}
          />
        )}

        {activeView === 'resume' && (
          <ResumeBuilder
            resumes={resumes}
            setResumes={setResumes}
            profile={profile}
            defaultPaperSize={defaultPaperSize}
          />
        )}

        {activeView === 'analysis' && (
          <SkillGap
            resumes={resumes}
            profile={profile}
            reports={reports}
            setReports={setReports}
          />
        )}

        {activeView === 'profile' && (
          <Profile
            profile={profile}
            setProfile={setProfile}
            resumes={resumes}
            loadingWorkspace={workspaceLoading}
            onOpenResumes={() => transitionToView('resume')}
          />
        )}

        {activeView === 'settings' && (
          <Settings
            user={user}
            onUserUpdated={(nextUser) => {
              setUser(nextUser);
              const isPersistent = Boolean(localStorage.getItem('skillbit_stay_signed_in_until'));
              persistAuthUser(nextUser, isPersistent);
              setProfile({ ...profile, email: nextUser.email });
            }}
            defaultPaperSize={defaultPaperSize}
            setDefaultPaperSize={setDefaultPaperSize}
            appTheme={appTheme}
            setAppTheme={setAppTheme}
            colorMode={colorMode}
            setColorMode={setColorMode}
            onAccountDataRemoved={handleAccountDataRemoved}
          />
        )}
      </main>

      {showStaySignedInModal && (
        <div
          className="session-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stay-signed-in-title"
        >
          <div className="session-modal-card">
            <div className="session-modal-icon">
              <Icon name="check" size={22} />
            </div>
            <h2 id="stay-signed-in-title">Stay signed in?</h2>
            <p>
              Would you like to stay signed in on this device for <strong>30 days</strong>?
              If not, you will be logged out automatically when your current browser session ends.
            </p>
            <div className="session-modal-actions">
              <button
                type="button"
                className="session-btn-secondary"
                disabled={savingSessionChoice}
                onClick={() => handleSessionPreferenceChoice(false)}
              >
                No, this session only
              </button>
              <button
                type="button"
                className="session-btn-primary"
                disabled={savingSessionChoice}
                onClick={() => handleSessionPreferenceChoice(true)}
              >
                {savingSessionChoice ? 'Saving...' : 'Yes, stay signed in (30 days)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
