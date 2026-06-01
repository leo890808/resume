import { useEffect, useRef, useState } from "react";
import { useTheme } from "./theme";

const VALID_USERNAME = import.meta.env.VITE_USERNAME || "admin";
const VALID_PASSWORD = import.meta.env.VITE_PASSWORD || "admin";
const AUTH_KEY = "open-resume-auth";

export function isAuthenticated(): boolean {
  return sessionStorage.getItem(AUTH_KEY) === "true";
}

export function logout(): void {
  sessionStorage.removeItem(AUTH_KEY);
  window.location.href = "/";
}

interface LoginPageProps {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);
  const { dark, toggle } = useTheme();

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    await new Promise((r) => setTimeout(r, 600));

    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, "true");
      onLogin();
    } else {
      setIsLoading(false);
      setError("帳號或密碼不正確，請重試");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setPassword("");
    }
  };

  return (
    <div className="login-root">
      {/* Animated background */}
      <div className="login-bg">
        <div className="login-orb login-orb-1" />
        <div className="login-orb login-orb-2" />
        <div className="login-orb login-orb-3" />
        <div className="login-grid" />
      </div>

      {/* Theme toggle */}
      <button
        onClick={toggle}
        className="theme-toggle fixed top-6 right-6 z-20 w-9 h-9 flex items-center justify-center rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
        aria-label="切換主題"
      >
        {dark ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </button>

      {/* Card */}
      <div className={`login-card ${shake ? "login-shake" : ""}`}>
        {/* Logo */}
        <div className="login-logo-wrap">
          <div className="login-logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <title>open-resume logo</title>
              <rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor" />
              <path d="M8 8h8M8 12h6M8 16h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <div className="login-header">
          <h1 className="login-title">登入</h1>
          <p className="login-subtitle">請輸入帳號密碼以存取履歷系統</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {/* Username */}
          <div className="login-field">
            <label htmlFor="login-username" className="login-label">
              帳號
            </label>
            <div className="login-input-wrap">
              <span className="login-input-icon">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
              </span>
              <input
                id="login-username"
                ref={usernameRef}
                type="text"
                autoComplete="username"
                placeholder="請輸入帳號"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError("");
                }}
                className="login-input"
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password */}
          <div className="login-field">
            <label htmlFor="login-password" className="login-label">
              密碼
            </label>
            <div className="login-input-wrap">
              <span className="login-input-icon">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="請輸入密碼"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                className="login-input"
                disabled={isLoading}
              />
              <button
                type="button"
                className="login-eye-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "隱藏密碼" : "顯示密碼"}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="login-error" role="alert">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            id="login-submit"
            type="submit"
            className="login-btn"
            disabled={isLoading || !username || !password}
          >
            {isLoading ? (
              <span className="login-btn-inner">
                <span className="login-spinner" />
                驗證中…
              </span>
            ) : (
              <span className="login-btn-inner">
                登入
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
            )}
          </button>
        </form>

        <p className="login-footer">Open Resume &mdash; AI-native resume framework</p>
      </div>

      <style>{`
        .login-root {
          min-height: 100dvh;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          background: var(--bg-page);
          font-family: "Inter", "SF Pro", "PingFang SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
        }

        .login-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
        }

        .login-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(oklch(1 0 0 / 0.03) 1px, transparent 1px),
            linear-gradient(90deg, oklch(1 0 0 / 0.03) 1px, transparent 1px);
          background-size: 40px 40px;
        }

        .login-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.18;
        }

        .login-orb-1 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, oklch(0.62 0.2 28), transparent 70%);
          top: -120px; right: -80px;
          animation: orb-float 9s ease-in-out infinite;
        }

        .login-orb-2 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, oklch(0.65 0.15 200), transparent 70%);
          bottom: -100px; left: -60px;
          animation: orb-float 12s ease-in-out 2s infinite reverse;
        }

        .login-orb-3 {
          width: 300px; height: 300px;
          background: radial-gradient(circle, oklch(0.75 0.12 60), transparent 70%);
          top: 40%; left: 30%;
          opacity: 0.09;
          animation: orb-float 15s ease-in-out 5s infinite;
        }

        @keyframes orb-float {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-24px) scale(1.06); }
        }

        .login-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 420px;
          margin: 1.5rem;
          padding: 2.5rem 2.25rem 2rem;
          background: color-mix(in srgb, var(--bg-surface) 85%, transparent);
          border: 1px solid var(--border-subtle);
          border-radius: 1.25rem;
          box-shadow: 0 24px 64px -12px rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          animation: card-in 0.5s cubic-bezier(0.22, 0.61, 0.36, 1) both;
        }

        @keyframes card-in {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }

        .login-shake {
          animation: shake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }

        @keyframes shake {
          10%, 90%  { transform: translateX(-2px); }
          20%, 80%  { transform: translateX(4px); }
          30%, 70%  { transform: translateX(-6px); }
          40%, 60%  { transform: translateX(6px); }
          50%       { transform: translateX(-4px); }
        }

        .login-logo-wrap {
          display: flex;
          justify-content: center;
          margin-bottom: 1.5rem;
        }

        .login-logo {
          width: 56px; height: 56px;
          display: flex; align-items: center; justify-content: center;
          background: color-mix(in srgb, var(--accent) 10%, transparent);
          border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
          border-radius: 0.875rem;
          color: var(--accent);
          transition: box-shadow 0.2s;
        }

        .login-logo:hover {
          box-shadow: 0 0 24px color-mix(in srgb, var(--accent) 20%, transparent);
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .login-title {
          font-size: 1.5rem;
          font-weight: 700;
          letter-spacing: -0.03em;
          color: var(--text-primary);
          margin: 0 0 0.375rem;
          line-height: 1.2;
        }

        .login-subtitle {
          font-size: 0.8125rem;
          color: var(--text-secondary);
          margin: 0;
          letter-spacing: -0.005em;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .login-field {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
        }

        .login-label {
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--text-secondary);
          letter-spacing: -0.01em;
        }

        .login-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .login-input-icon {
          position: absolute;
          left: 0.75rem;
          color: var(--text-muted);
          display: flex;
          pointer-events: none;
          transition: color 0.15s;
        }

        .login-input-wrap:focus-within .login-input-icon {
          color: var(--accent);
        }

        .login-input {
          width: 100%;
          padding: 0.625rem 0.875rem 0.625rem 2.375rem;
          background: var(--bg-elevated);
          border: 1px solid var(--border-subtle);
          border-radius: 0.5rem;
          color: var(--text-primary);
          font-size: 0.875rem;
          font-family: inherit;
          letter-spacing: -0.005em;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
          -webkit-appearance: none;
        }

        .login-input::placeholder {
          color: var(--text-muted);
        }

        .login-input:focus {
          border-color: color-mix(in srgb, var(--accent) 50%, transparent);
          background: color-mix(in srgb, var(--bg-elevated) 90%, white);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 12%, transparent);
        }

        html:not(.dark) .login-input:focus {
          background: var(--bg-elevated);
        }

        .login-input:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .login-eye-btn {
          position: absolute;
          right: 0.75rem;
          color: var(--text-muted);
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          padding: 0.25rem;
          border-radius: 0.25rem;
          transition: color 0.15s;
        }

        .login-eye-btn:hover {
          color: var(--text-secondary);
        }

        .login-error {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 0.75rem;
          background: oklch(0.55 0.21 27 / 0.12);
          border: 1px solid oklch(0.55 0.21 27 / 0.3);
          border-radius: 0.5rem;
          color: oklch(0.75 0.18 25);
          font-size: 0.8125rem;
          letter-spacing: -0.005em;
          animation: error-in 0.2s ease both;
        }

        @keyframes error-in {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .login-btn {
          margin-top: 0.5rem;
          padding: 0.6875rem 1rem;
          background: var(--accent);
          border: none;
          border-radius: 0.5rem;
          color: var(--bg-page);
          font-size: 0.9375rem;
          font-weight: 600;
          font-family: inherit;
          letter-spacing: -0.01em;
          cursor: pointer;
          transition: background 0.15s, box-shadow 0.15s, transform 0.1s, opacity 0.15s;
        }

        .login-btn:hover:not(:disabled) {
          opacity: 0.9;
          transform: translateY(-1px);
        }

        .login-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .login-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .login-btn-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .login-spinner {
          width: 14px; height: 14px;
          border: 2px solid color-mix(in srgb, var(--bg-page) 25%, transparent);
          border-top-color: var(--bg-page);
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .login-footer {
          margin-top: 1.75rem;
          text-align: center;
          font-size: 0.6875rem;
          color: var(--text-muted);
          letter-spacing: 0.02em;
        }
      `}</style>
    </div>
  );
}
