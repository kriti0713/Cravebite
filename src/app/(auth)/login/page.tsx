'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setServerError('');

    const result = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    setIsLoading(false);

    if (result?.error) {
      setServerError(result.error);
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  };

  return (
    <div className="login-container animate-fade-in">
      <div className="login-card glass-panel">
        <div className="login-header">
          <div className="login-icon">🔐</div>
          <h1 className="login-title">Welcome back!</h1>
          <p className="login-subtitle">Sign in to continue ordering</p>
        </div>

        {serverError && (
          <div className="error-banner animate-scale-in">
            <span>⚠️</span>
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <div className="input-wrapper">
            <label className="input-label" htmlFor="login-email">Email Address</label>
            <div className="input-icon-wrapper">
              <Mail size={16} className="input-icon" />
              <input
                id="login-email"
                type="email"
                className={`input-field input-with-icon ${errors.email ? 'error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoComplete="email"
              />
            </div>
            {errors.email && <span className="input-error">{errors.email}</span>}
          </div>

          <div className="input-wrapper">
            <label className="input-label" htmlFor="login-password">Password</label>
            <div className="input-icon-wrapper">
              <Lock size={16} className="input-icon" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className={`input-field input-with-icon input-with-icon-right ${errors.password ? 'error' : ''}`}
                placeholder="Your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="input-icon-right"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="input-error">{errors.password}</span>}
          </div>

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={isLoading}
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {isLoading ? (
              <><Loader2 size={18} className="animate-spin" /> Signing In...</>
            ) : (
              <>Sign In <ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <div className="login-footer">
          <span>Don&apos;t have an account?</span>
          <Link href="/register" className="login-link">Create Account →</Link>
        </div>
      </div>

      <style jsx>{`
        .login-container {
          width: 100%;
          max-width: 420px;
          padding: 1rem;
        }

        .login-card {
          padding: 2.5rem;
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .login-icon {
          font-size: 2.5rem;
          margin-bottom: 0.75rem;
        }

        .login-title {
          font-family: var(--font-heading);
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.375rem;
        }

        .login-subtitle {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        .error-banner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(239, 71, 111, 0.1);
          border: 1px solid rgba(239, 71, 111, 0.25);
          border-radius: var(--radius-md);
          padding: 0.75rem 1rem;
          margin-bottom: 1.25rem;
          color: #ef476f;
          font-size: 0.875rem;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .input-icon-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 0.875rem;
          color: var(--text-muted);
          pointer-events: none;
          z-index: 1;
        }

        .input-icon-right {
          position: absolute;
          right: 0.875rem;
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 0;
          display: flex;
          align-items: center;
          transition: color var(--transition-fast);
        }

        .input-icon-right:hover {
          color: var(--text-primary);
        }

        .input-with-icon-right {
          padding-right: 2.75rem;
        }

        .login-footer {
          margin-top: 1.75rem;
          text-align: center;
          font-size: 0.875rem;
          color: var(--text-secondary);
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
        }

        .login-link {
          color: var(--color-primary);
          font-weight: 600;
          transition: color var(--transition-fast);
        }

        .login-link:hover {
          color: var(--color-primary-light);
        }
      `}</style>
    </div>
  );
}
