import React, { useState } from 'react';
import api, { getApiBaseUrl, isLiveBackendEnabled } from './api.js';
import { Icon, SkillBitLogo } from './ui.jsx';

export default function Login({ onSuccess, onBack, initialError = '' }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'otp'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    const useLive = isLiveBackendEnabled();

    if (mode === 'login') {
      if (!useLive) {
        onSuccess({
          name: name.trim() || 'Aarav Mehta',
          email: email.trim(),
          token: 'demo-jwt-token'
        });
        return;
      }

      setLoading(true);
      try {
        const res = await api.post('/auth/login', {
          email: email.trim(),
          password: password
        });
        const token = res.data.access_token || res.data.token || '';
        onSuccess({
          name: (res.data.user && res.data.user.name) || email.split('@')[0],
          email: email.trim(),
          token: token
        });
      } catch (err) {
        const detail = err.response && err.response.data && err.response.data.detail;
        setError(detail || 'Could not reach FastAPI backend. Try Demo Mode or start your server.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }

      if (!useLive) {
        setMode('otp');
        return;
      }

      setLoading(true);
      try {
        await api.post('/auth/register', {
          full_name: name.trim(),
          email: email.trim(),
          password: password
        });
        setMode('otp');
      } catch (err) {
        const detail = err.response && err.response.data && err.response.data.detail;
        setError(detail || 'Registration failed. Check if the FastAPI backend is running.');
      } finally {
        setLoading(false);
      }
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    if (otp.trim().length < 4) {
      setError('Enter the 6-digit verification code (any 6 digits work in Demo Mode).');
      return;
    }

    if (!isLiveBackendEnabled()) {
      onSuccess({
        name: name.trim() || 'Aarav Mehta',
        email: email.trim(),
        token: 'demo-jwt-token'
      });
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', {
        email: email.trim(),
        otp: otp.trim()
      });
      onSuccess({
        name: (res.data.user && res.data.user.name) || name.trim() || email.split('@')[0],
        email: (res.data.user && res.data.user.email) || email.trim(),
        token: res.data.access_token || ''
      });
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setError(detail || 'Invalid or expired OTP code.');
    } finally {
      setLoading(false);
    }
  }

  function handleGoogleLogin() {
    if (isLiveBackendEnabled()) {
      window.location.href = getApiBaseUrl() + '/auth/google';
      return;
    }
    onSuccess({
      name: 'Aarav Mehta',
      email: 'aarav.mehta@gmail.com',
      token: 'demo-google-jwt'
    });
  }

  return (
    <div className="auth-shell">
      <div className="auth-bg-grid" aria-hidden="true" />
      <div className="auth-card">
        <div className="auth-card-top">
          <SkillBitLogo theme="light" size={34} />
          <button type="button" className="ghost-pill-btn" onClick={onBack}>
            <Icon name="arrowLeft" size={16} />
            <span>Back</span>
          </button>
        </div>

        {mode !== 'otp' ? (
          <>
            <div className="auth-heading">
              <h2>{mode === 'login' ? 'Welcome back' : 'Create your studio account'}</h2>
              <p>
                {mode === 'login'
                  ? 'Sign in to open your Resume Builder and Skill Gap reports.'
                  : 'Verify your email with a quick 6-digit code to save your profile.'}
              </p>
            </div>

            <button type="button" className="google-auth-btn" onClick={handleGoogleLogin}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2.1 3v2.5h3.4c2-1.8 3-4.5 3-7.3z"
                />
                <path
                  fill="#34A853"
                  d="M12 22c2.8 0 5.1-.9 6.8-2.5l-3.4-2.5c-.9.6-2.1 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H2.8v2.6C4.5 19.8 8 22 12 22z"
                />
                <path
                  fill="#FBBC05"
                  d="M6.3 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H2.8C2.1 9 1.8 10.5 1.8 12s.4 3 1 4.4l3.5-2.6z"
                />
                <path
                  fill="#EA4335"
                  d="M12 6c1.5 0 2.9.5 3.9 1.5l2.9-2.9C17.1 3 14.8 2 12 2 8 2 4.5 4.2 2.8 7.6l3.5 2.6C7.1 7.8 9.4 6 12 6z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="auth-divider">
              <span>or use email</span>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <label className="field-group">
                  <span>Full Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Aarav Mehta"
                  />
                </label>
              )}

              <label className="field-group">
                <span>Email Address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>

              <label className="field-group">
                <span>Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </label>

              {error && <div className="form-error">{error}</div>}

              <button type="submit" className="primary-royal-btn" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In & Open Builder'
                  : 'Send 6-Digit OTP'}
              </button>
            </form>

            <div className="auth-footer">
              {mode === 'login' ? (
                <p>
                  New to SkillBit?{' '}
                  <button type="button" className="inline-link-btn" onClick={() => setMode('signup')}>
                    Create an account
                  </button>
                </p>
              ) : (
                <p>
                  Already have an account?{' '}
                  <button type="button" className="inline-link-btn" onClick={() => setMode('login')}>
                    Sign in
                  </button>
                </p>
              )}
              <span className="auth-mode-note">
                {isLiveBackendEnabled()
                  ? 'Connected to FastAPI (' + getApiBaseUrl() + ')'
                  : 'Instant Local Mode active — switch to FastAPI anytime in Settings'}
              </span>
            </div>
          </>
        ) : (
          <form className="auth-form" onSubmit={handleVerifyOtp}>
            <div className="auth-heading">
              <h2>Verify your email</h2>
              <p>
                Enter the 6-digit OTP sent to <strong>{email}</strong>. (In Local Mode, enter any
                6 digits such as <code>123456</code>.)
              </p>
            </div>

            <label className="field-group">
              <span>6-Digit OTP Code</span>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="otp-input"
              />
            </label>

            {error && <div className="form-error">{error}</div>}

            <button type="submit" className="primary-royal-btn" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Enter Workspace'}
            </button>

            <button
              type="button"
              className="ghost-pill-btn full-width"
              onClick={() => setMode('signup')}
            >
              Change Email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
