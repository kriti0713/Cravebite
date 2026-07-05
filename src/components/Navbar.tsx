'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { ShoppingCart, Menu, X, ChevronDown, LogOut, User, LayoutDashboard, UtensilsCrossed } from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();
  const { totalItems } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-inner container">
        {/* Logo */}
        <Link href="/" className="navbar-brand">
          <span className="navbar-logo">🍔</span>
          <span className="navbar-name">CraveBite</span>
        </Link>

        {/* Desktop Nav */}
        <div className="navbar-links hide-mobile">
          <Link href="/" className="nav-link">Home</Link>
          <Link href="/restaurants" className="nav-link">Restaurants</Link>
        </div>

        {/* Right side */}
        <div className="navbar-right">
          {/* Cart */}
          <Link href="/checkout" className="cart-btn" aria-label="View cart">
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span className="cart-badge animate-bounce-in">{totalItems}</span>
            )}
          </Link>

          {/* Auth */}
          {session ? (
            <div className="user-menu" onMouseLeave={() => setDropdownOpen(false)}>
              <button
                className="user-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-expanded={dropdownOpen}
                aria-label="User menu"
              >
                <div className="user-avatar">
                  {session.user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="user-name hide-mobile">{session.user?.name?.split(' ')[0]}</span>
                <ChevronDown size={14} className={`dropdown-chevron ${dropdownOpen ? 'open' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="dropdown animate-scale-in">
                  <Link href="/dashboard" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <Link href="/dashboard/orders" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <UtensilsCrossed size={15} /> My Orders
                  </Link>
                  <div className="dropdown-divider" />
                  <button
                    className="dropdown-item dropdown-danger"
                    onClick={() => signOut({ callbackUrl: '/' })}
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm hide-mobile">
              Sign In
            </Link>
          )}

          {/* Mobile burger */}
          <button
            className="mobile-burger hide-desktop"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="mobile-menu animate-fade-in">
          <Link href="/" className="mobile-link" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link href="/restaurants" className="mobile-link" onClick={() => setMobileOpen(false)}>Restaurants</Link>
          {session ? (
            <>
              <Link href="/dashboard" className="mobile-link" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <Link href="/dashboard/orders" className="mobile-link" onClick={() => setMobileOpen(false)}>My Orders</Link>
              <button className="mobile-link mobile-signout" onClick={() => signOut({ callbackUrl: '/' })}>
                Sign Out
              </button>
            </>
          ) : (
            <Link href="/login" className="mobile-link mobile-cta" onClick={() => setMobileOpen(false)}>
              Sign In
            </Link>
          )}
        </div>
      )}

      <style jsx>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: var(--z-sticky);
          transition: all var(--transition-base);
          padding: 1rem 0;
        }

        .navbar-scrolled {
          background: rgba(10, 10, 15, 0.85);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-bottom: 1px solid var(--glass-border);
          box-shadow: 0 4px 30px rgba(0,0,0,0.4);
          padding: 0.625rem 0;
        }

        .navbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
        }

        .navbar-logo {
          font-size: 1.5rem;
          filter: drop-shadow(0 0 10px rgba(255,107,43,0.5));
        }

        .navbar-name {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          font-weight: 900;
          color: var(--text-primary);
          letter-spacing: -0.02em;
        }

        .navbar-links {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .nav-link {
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 500;
          padding: 0.5rem 0.875rem;
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
          text-decoration: none;
        }

        .nav-link:hover {
          color: var(--text-primary);
          background: var(--glass-bg);
        }

        .navbar-right {
          display: flex;
          align-items: center;
          gap: 0.625rem;
        }

        .cart-btn {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          transition: all var(--transition-base);
          text-decoration: none;
        }

        .cart-btn:hover {
          color: var(--color-primary);
          border-color: var(--border-accent);
          background: rgba(255,107,43,0.08);
        }

        .cart-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          background: var(--gradient-primary);
          color: white;
          font-size: 0.65rem;
          font-weight: 700;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--bg-base);
        }

        .user-menu {
          position: relative;
        }

        .user-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          padding: 0.375rem 0.75rem;
          color: var(--text-primary);
          cursor: pointer;
          transition: all var(--transition-base);
          font-size: 0.875rem;
          font-weight: 500;
        }

        .user-btn:hover {
          background: var(--glass-bg-hover);
          border-color: var(--glass-border-hover);
        }

        .user-avatar {
          width: 26px;
          height: 26px;
          background: var(--gradient-primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          color: white;
        }

        .user-name {
          max-width: 100px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .dropdown-chevron {
          transition: transform var(--transition-base);
          color: var(--text-muted);
        }

        .dropdown-chevron.open {
          transform: rotate(180deg);
        }

        .dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          background: var(--bg-elevated);
          border: 1px solid var(--border-default);
          border-radius: var(--radius-lg);
          min-width: 180px;
          padding: 0.5rem;
          box-shadow: var(--shadow-lg);
          z-index: var(--z-dropdown);
        }

        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          width: 100%;
          padding: 0.625rem 0.875rem;
          border-radius: var(--radius-sm);
          font-size: 0.875rem;
          color: var(--text-secondary);
          background: none;
          border: none;
          cursor: pointer;
          text-decoration: none;
          transition: all var(--transition-fast);
          text-align: left;
        }

        .dropdown-item:hover {
          background: var(--glass-bg);
          color: var(--text-primary);
        }

        .dropdown-danger:hover {
          background: rgba(239, 71, 111, 0.08);
          color: #ef476f;
        }

        .dropdown-divider {
          height: 1px;
          background: var(--border-subtle);
          margin: 0.375rem 0;
        }

        .mobile-burger {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .mobile-burger:hover {
          background: var(--glass-bg-hover);
        }

        .mobile-menu {
          background: rgba(10, 10, 15, 0.97);
          backdrop-filter: blur(24px);
          border-top: 1px solid var(--glass-border);
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .mobile-link {
          display: block;
          padding: 0.875rem 1rem;
          color: var(--text-secondary);
          font-size: 1rem;
          font-weight: 500;
          border-radius: var(--radius-md);
          text-decoration: none;
          background: none;
          border: none;
          text-align: left;
          cursor: pointer;
          transition: all var(--transition-fast);
          width: 100%;
        }

        .mobile-link:hover {
          color: var(--text-primary);
          background: var(--glass-bg);
        }

        .mobile-cta {
          background: var(--gradient-primary);
          color: white;
          font-weight: 600;
          text-align: center;
          margin-top: 0.5rem;
        }

        .mobile-signout {
          color: #ef476f;
        }
      `}</style>
    </nav>
  );
}
