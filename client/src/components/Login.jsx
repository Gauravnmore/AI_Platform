import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth }  from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import './Login.css';

const Login = () => {
  // ─────────────────────────────────────────
  // State — active tab, loading, form fields
  // ─────────────────────────────────────────
  const [tab,     setTab]     = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [form,    setForm]    = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  // Auth and theme context hooks
  const { login, register, googleLogin, user } = useAuth();
  const { theme, toggleTheme }                 = useTheme();
  const navigate = useNavigate();

  // ─────────────────────────────────────────
  // Redirect to dashboard if already logged in
  // ─────────────────────────────────────────
  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  // ─────────────────────────────────────────
  // Initialize Google Sign-In button
  // Re-runs when tab or theme changes
  // ─────────────────────────────────────────
  useEffect(() => {
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

    // Skip if Google Client ID is not configured
    if (!clientId || clientId.includes('your-client-id')) return;

    // Wait for Google SDK to load, then initialize
    const tryInit = setInterval(() => {
      if (window.google?.accounts?.id) {
        clearInterval(tryInit);

        // Initialize Google Sign-In with callback
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback:  handleGoogleCallback,
        });

        // Render the Google button inside the target div
        const btnEl = document.getElementById('google-signin-btn');
        if (btnEl) {
          window.google.accounts.id.renderButton(btnEl, {
            theme: theme === 'dark' ? 'filled_black' : 'outline',
            size:  'large',
            width: 340,
          });
        }
      }
    }, 300);

    // Cleanup interval on unmount
    return () => clearInterval(tryInit);
  }, [tab, theme]);

  // ─────────────────────────────────────────
  // Handle Google OAuth callback
  // Called after user selects Google account
  // ─────────────────────────────────────────
  const handleGoogleCallback = async (response) => {
    setLoading(true);
    try {
      const data = await googleLogin(response.credential);
      if (data.success) {
        toast.success(`Welcome, ${data.user.name}! 🎉`);
        navigate('/dashboard');
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Google login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Update form field value on change
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ─────────────────────────────────────────
  // Handle email/password form submission
  // Works for both login and register
  // ─────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!form.email || !form.password)
      return toast.error('Please enter email and password');

    // Additional validation for registration
    if (tab === 'register') {
      if (!form.name)
        return toast.error('Please enter your name');
      if (form.password.length < 6)
        return toast.error('Password must be at least 6 characters');
    }

    setLoading(true);
    try {
      // Call login or register based on active tab
      const fn   = tab === 'login' ? login : register;
      const data = await fn(form);

      if (data.success) {
        toast.success(
          tab === 'login'
            ? `Welcome back, ${data.user.name}!`
            : `Account created! Welcome, ${data.user.name} 🎉`
        );
        navigate('/dashboard');
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || 'Server error. Is the backend running?'
      );
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────
  return (
    <div className="auth-page">

      {/* Background glow orbs — decorative */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <div className="auth-card fade-up">

        {/* Dark / Light Mode Toggle Button */}
        <button
          className="login-theme-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* Logo & Company Name & Tagline */}
        <div className="auth-logo">
          <span className="logo-spark">✦</span>
          <div>
            <span className="logo-name">AI Platform</span>
            <div className="logo-company">SmartGenesis</div>
          </div>
        </div>
        <p className="auth-tagline">Website Generator &amp; ICP Discovery Agent</p>

        {/* Login / Register Tab Switcher */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => setTab('login')}
          >
            Login
          </button>
          <button
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => setTab('register')}
          >
            Register
          </button>
        </div>

        {/* Auth Form — Email & Password */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>

          {/* Name field — only shown on Register tab */}
          {tab === 'register' && (
            <div className="field fade-up">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>
          )}

          {/* Email Field */}
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          {/* Password Field with Show/Hide Toggle */}
          <div className="field">
            <label>Password</label>
            <div className="password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button className="btn-submit" type="submit" disabled={loading}>
            {loading && <span className="spinner-sm" />}
            {loading
              ? 'Please wait…'
              : tab === 'login' ? 'Login' : 'Create Account'}
          </button>

        </form>

        {/* Divider */}
        <div className="auth-divider">
          <span /><p>or continue with</p><span />
        </div>

        {/* Google Sign-In Button
            Rendered by Google GSI SDK into this div */}
        <div className="google-wrap">
          <div id="google-signin-btn" />
        </div>

      </div>
    </div>
  );
};

export default Login;