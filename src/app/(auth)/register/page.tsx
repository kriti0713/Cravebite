'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Lock, Phone, MapPin, Eye, EyeOff, ArrowRight, Loader2, Check } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    defaultAddress: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.name || form.name.length < 2) newErrors.name = 'Name must be at least 2 characters';
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (!form.password || form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setServerError('');

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        defaultAddress: form.defaultAddress,
      }),
    });

    const data = await res.json();
    setIsLoading(false);

    if (!res.ok) {
      setServerError(data.error || 'Registration failed');
    } else {
      setSuccess(true);
      setTimeout(() => router.push('/login'), 2000);
    }
  };

  if (success) {
    return (
      <div className="register-container">
        <div className="success-card glass-panel animate-bounce-in">
          <div className="success-icon">✅</div>
          <h2 className="success-title">Account Created!</h2>
          <p className="success-text">Redirecting you to sign in...</p>
        </div>
        <style jsx>{`
          .register-container { width: 100%; max-width: 440px; padding: 1rem; }
          .success-card { padding: 3rem; text-align: center; }
          .success-icon { font-size: 3rem; margin-bottom: 1rem; }
          .success-title { font-family: var(--font-heading); font-size: 1.75rem; font-weight: 800; color: var(--color-success); margin-bottom: 0.5rem; }
          .success-text { color: var(--text-secondary); }
        `}</style>
      </div>
    );
  }

  return (
    <div className="register-container animate-fade-in">
      <div className="register-card glass-panel">
        <div className="register-header">
          <div className="register-icon">🍽️</div>
          <h1 className="register-title">Create Account</h1>
          <p className="register-subtitle">Join thousands of food lovers</p>
        </div>

        {serverError && (
          <div className="error-banner animate-scale-in">
            <span>⚠️</span>
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="register-form" noValidate>
          <div className="form-row">
            <div className="input-wrapper">
              <label className="input-label" htmlFor="reg-name">Full Name</label>
              <div className="input-icon-wrapper">
                <User size={16} className="input-icon" />
                <input
                  id="reg-name"
                  type="text"
                  className={`input-field input-with-icon ${errors.name ? 'error' : ''}`}
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              {errors.name && <span className="input-error">{errors.name}</span>}
            </div>

            <div className="input-wrapper">
              <label className="input-label" htmlFor="reg-phone">Phone Number</label>
              <div className="input-icon-wrapper">
                <Phone size={16} className="input-icon" />
                <input
                  id="reg-phone"
                  type="tel"
                  className="input-field input-with-icon"
                  placeholder="+91 9876543210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="input-wrapper">
            <label className="input-label" htmlFor="reg-email">Email Address</label>
            <div className="input-icon-wrapper">
              <Mail size={16} className="input-icon" />
              <input
                id="reg-email"
                type="email"
                className={`input-field input-with-icon ${errors.email ? 'error' : ''}`}
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            {errors.email && <span className="input-error">{errors.email}</span>}
          </div>

          <div className="form-row">
            <div className="input-wrapper">
              <label className="input-label" htmlFor="reg-password">Password</label>
              <div className="input-icon-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input-field input-with-icon input-with-icon-right ${errors.password ? 'error' : ''}`}
                  placeholder="Min 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" className="input-icon-right" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="input-error">{errors.password}</span>}
            </div>

            <div className="input-wrapper">
              <label className="input-label" htmlFor="reg-confirm">Confirm Password</label>
              <div className="input-icon-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className={`input-field input-with-icon ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Repeat password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                />
              </div>
              {errors.confirmPassword && <span className="input-error">{errors.confirmPassword}</span>}
            </div>
          </div>

          <div className="input-wrapper">
            <label className="input-label" htmlFor="reg-address">Default Delivery Address</label>
            <div className="input-icon-wrapper">
              <MapPin size={16} className="input-icon" />
              <input
                id="reg-address"
                type="text"
                className="input-field input-with-icon"
                placeholder="123, Your Street, City, PIN"
                value={form.defaultAddress}
                onChange={(e) => setForm({ ...form, defaultAddress: e.target.value })}
              />
            </div>
          </div>

          <button
            id="register-submit"
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={isLoading}
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {isLoading ? (
              <><Loader2 size={18} className="animate-spin" /> Creating Account...</>
            ) : (
              <>Create Account <ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <div className="register-footer">
          <span>Already have an account?</span>
          <Link href="/login" className="register-link">Sign In →</Link>
        </div>
      </div>

      <style jsx>{`
        .register-container {
          width: 100%;
          max-width: 520px;
          padding: 1rem;
        }

        .register-card {
          padding: 2rem 2.5rem;
        }

        .register-header {
          text-align: center;
          margin-bottom: 1.75rem;
        }

        .register-icon {
          font-size: 2.5rem;
          margin-bottom: 0.75rem;
        }

        .register-title {
          font-family: var(--font-heading);
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 0.375rem;
        }

        .register-subtitle {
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

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        @media (max-width: 480px) {
          .form-row { grid-template-columns: 1fr; }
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

        .input-icon-right:hover { color: var(--text-primary); }
        .input-with-icon-right { padding-right: 2.75rem; }

        .register-footer {
          margin-top: 1.5rem;
          text-align: center;
          font-size: 0.875rem;
          color: var(--text-secondary);
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
        }

        .register-link {
          color: var(--color-primary);
          font-weight: 600;
          transition: color var(--transition-fast);
        }

        .register-link:hover { color: var(--color-primary-light); }
      `}</style>
    </div>
  );
}
