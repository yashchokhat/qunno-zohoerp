'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, AlertCircle, ArrowRight, Sparkles, Shield } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Check if already authenticated
  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated) router.replace('/dashboard');
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        router.push('/dashboard');
      } else {
        setError(data.error || 'Authentication failed. Please verify credentials.');
      }
    } catch {
      setError('Network communication error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemo = () => {
    setUsername('admin');
    setPassword('admin12345');
    setError('');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at 50% 15%, #EFF6FF 0%, #F8FAFC 70%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 10 }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ display: 'inline-flex', justifyContent: 'center', marginBottom: 12 }}>
            <Logo size="lg" showSubtitle={false} />
          </div>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: 14,
              margin: '6px 0 0',
              fontWeight: 500,
            }}
          >
            Enterprise Commerce Cloud &middot; Zoho ERP v3
          </p>
        </div>

        {/* Login Card */}
        <div
          className="card"
          style={{
            padding: '36px 32px',
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.07), 0 0 1px rgba(0, 0, 0, 0.08)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <h2
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: '#0F172A',
                margin: '0 0 6px',
                letterSpacing: '-0.015em',
              }}
            >
              Sign In to Your Workspace
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
              Real-time synchronization with Zoho live orders and catalog
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div
                className="conn-banner disconnected"
                style={{ marginBottom: 20, borderRadius: 'var(--radius-md)' }}
                role="alert"
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group" style={{ marginBottom: 18 }}>
              <label htmlFor="username" className="form-label required">
                Username or Email
              </label>
              <input
                id="username"
                type="text"
                className={`input ${error ? 'error' : ''}`}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
                disabled={isLoading}
                placeholder="e.g. admin"
                aria-required="true"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="password" className="form-label required">
                  Password
                </label>
              </div>
              <div className="search-input-wrapper" style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input ${error ? 'error' : ''}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={isLoading}
                  placeholder="Enter workspace password"
                  aria-required="true"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0,
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center', gap: 10 }}
              disabled={isLoading}
            >
              <span>{isLoading ? 'Authenticating...' : 'Sign In to Workspace'}</span>
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Quick Demo Fill Button */}
          <div
            style={{
              marginTop: 24,
              paddingTop: 20,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <Shield size={14} style={{ color: '#2563EB' }} />
              <span>Admin Profile Ready</span>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="btn btn-secondary btn-sm"
              style={{
                fontSize: 11,
                padding: '4px 10px',
                color: '#2563EB',
                borderColor: '#BFDBFE',
                background: '#EFF6FF',
              }}
            >
              <Sparkles size={11} />
              <span>Auto-fill Demo</span>
            </button>
          </div>
        </div>

        {/* Footer info */}
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
            Zoho ERP v3 Enterprise API &middot; India Data Centre
          </span>
        </div>
      </div>
    </div>
  );
}
