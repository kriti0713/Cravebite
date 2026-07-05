'use client';

import Link from 'next/link';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link href="/" className="footer-logo">
            <span className="logo-icon">🍔</span>
            <span className="logo-text">CraveBite</span>
          </Link>
          <p className="footer-description">
            Bringing your favorite meals from top-rated restaurants straight to your door. Fast, fresh, and hassle-free.
          </p>
          <div className="social-links">
            <a href="#" className="social-icon" aria-label="Facebook">
              <Facebook size={18} />
            </a>
            <a href="#" className="social-icon" aria-label="Twitter">
              <Twitter size={18} />
            </a>
            <a href="#" className="social-icon" aria-label="Instagram">
              <Instagram size={18} />
            </a>
          </div>
        </div>

        <div className="footer-links-col">
          <h3 className="footer-heading">Quick Links</h3>
          <ul className="footer-links">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/restaurants">Browse Restaurants</Link></li>
            <li><Link href="/checkout">My Cart</Link></li>
            <li><Link href="/dashboard">Customer Dashboard</Link></li>
          </ul>
        </div>

        <div className="footer-links-col">
          <h3 className="footer-heading">Legal</h3>
          <ul className="footer-links">
            <li><a href="#">Terms of Service</a></li>
            <li><a href="#">Privacy Policy</a></li>
            <li><a href="#">Refund Policy</a></li>
            <li><a href="#">Delivery Information</a></li>
          </ul>
        </div>

        <div className="footer-contact-col">
          <h3 className="footer-heading">Contact Us</h3>
          <ul className="footer-contact-info">
            <li>
              <Phone size={16} />
              <span>+91 98765 43210</span>
            </li>
            <li>
              <Mail size={16} />
              <span>support@cravebite.com</span>
            </li>
            <li>
              <MapPin size={16} />
              <span>123 Foodie Street, Gourmet Enclave, New Delhi, India</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p className="copyright">
            &copy; {new Date().getFullYear()} CraveBite. All rights reserved.
          </p>
          <p className="made-with">
            Made with <Heart size={14} className="heart-icon" /> for food lovers.
          </p>
        </div>
      </div>

      <style jsx>{`
        .footer {
          background: #0d0d15;
          border-top: 1px solid var(--border-subtle);
          padding: 5rem 0 2rem;
          color: var(--text-secondary);
          margin-top: auto;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 2fr;
          gap: 3rem;
          margin-bottom: 4rem;
        }

        @media (max-width: 992px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr;
            gap: 2.5rem;
          }
        }

        @media (max-width: 576px) {
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }

        .footer-brand-col {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .footer-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          text-decoration: none;
        }

        .logo-icon {
          font-size: 1.75rem;
        }

        .logo-text {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 900;
          color: var(--text-primary);
          letter-spacing: -0.02em;
        }

        .footer-description {
          font-size: 0.9rem;
          line-height: 1.6;
        }

        .social-links {
          display: flex;
          gap: 0.75rem;
        }

        .social-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
          transition: all var(--transition-base);
        }

        .social-icon:hover {
          color: var(--color-primary);
          border-color: var(--border-accent);
          background: rgba(255, 107, 43, 0.08);
          transform: translateY(-2px);
        }

        .footer-heading {
          font-family: var(--font-heading);
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 1.5rem;
        }

        .footer-links {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .footer-links a {
          font-size: 0.9rem;
          color: var(--text-secondary);
          transition: all var(--transition-fast);
        }

        .footer-links a:hover {
          color: var(--color-primary-light);
          padding-left: 4px;
        }

        .footer-contact-info {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .footer-contact-info li {
          display: flex;
          gap: 0.75rem;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .footer-contact-info li :global(svg) {
          color: var(--color-primary);
          flex-shrink: 0;
          margin-top: 0.2rem;
        }

        .footer-bottom {
          border-top: 1px solid var(--border-subtle);
          padding-top: 2rem;
        }

        .footer-bottom-inner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        @media (max-width: 576px) {
          .footer-bottom-inner {
            flex-direction: column;
            text-align: center;
          }
        }

        .heart-icon {
          color: var(--color-secondary);
          display: inline;
          vertical-align: middle;
          animation: beat 1s infinite alternate;
        }

        @keyframes beat {
          to { transform: scale(1.15); }
        }
      `}</style>
    </footer>
  );
}
