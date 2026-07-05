'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, Sparkles } from 'lucide-react';

interface Particle {
  id: number;
  emoji: string;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

const FOOD_EMOJIS = ['🍕', '🍔', '🍣', '🌮', '🍜', '🍩', '🍰', '🥗', '🍱', '🌯', '🥘', '🍛'];

export default function HeroSection() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [particles, setParticles] = useState<Particle[]>([]);
  const [mounted, setMounted] = useState(false);

  // Hydration-safe: only generate particles after mount on client
  useEffect(() => {
    setMounted(true);
    const generated: Particle[] = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      emoji: FOOD_EMOJIS[i % FOOD_EMOJIS.length],
      x: Math.random() * 90 + 5,
      y: Math.random() * 80 + 10,
      size: Math.random() * 1.5 + 1.5,
      delay: Math.random() * 4,
      duration: Math.random() * 3 + 4,
    }));
    setParticles(generated);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/restaurants?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push('/restaurants');
    }
  };

  return (
    <section className="hero">
      {/* Floating particles — only rendered after mount */}
      {mounted && (
        <div className="particles" aria-hidden="true">
          {particles.map((p) => (
            <span
              key={p.id}
              className="particle"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                fontSize: `${p.size}rem`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
              }}
            >
              {p.emoji}
            </span>
          ))}
        </div>
      )}

      <div className="hero-content container">
        <div className="hero-badge animate-fade-in">
          <Sparkles size={14} />
          <span>1000+ Restaurants • 20 min Avg Delivery</span>
        </div>

        <h1 className="hero-heading animate-fade-in delay-100">
          Your Cravings,<br />
          <span className="text-gradient">Delivered Fast 🚀</span>
        </h1>

        <p className="hero-subheading animate-fade-in delay-200">
          Discover mouth-watering dishes from the best local restaurants.
          Fresh, hot, and at your doorstep in minutes.
        </p>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="hero-search animate-fade-in delay-300">
          <div className="search-wrapper">
            <Search size={20} className="search-icon" />
            <input
              id="hero-search"
              type="text"
              className="search-input"
              placeholder="Search restaurants or cuisines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search restaurants"
            />
            <button type="submit" className="search-btn btn btn-primary">
              <span className="hide-mobile">Find Food</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </form>

        {/* Popular searches */}
        <div className="hero-popular animate-fade-in delay-400">
          <span className="popular-label">Popular:</span>
          {['Pizza', 'Biryani', 'Burgers', 'Sushi', 'Healthy'].map((q) => (
            <button
              key={q}
              className="popular-tag"
              onClick={() => router.push(`/restaurants?search=${q}`)}
            >
              {q}
            </button>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="hero-cta animate-fade-in delay-500">
          <button className="btn btn-primary btn-xl" onClick={() => router.push('/restaurants')}>
            Order Now 🍽️
          </button>
          <button className="btn btn-secondary btn-xl" onClick={() => router.push('/register')}>
            Join for Free
          </button>
        </div>

        {/* Stats */}
        <div className="hero-stats animate-fade-in delay-500">
          {[
            { emoji: '🍽️', value: '1000+', label: 'Restaurants' },
            { emoji: '⚡', value: '20 min', label: 'Avg Delivery' },
            { emoji: '⭐', value: '4.8', label: 'Avg Rating' },
            { emoji: '😊', value: '50K+', label: 'Happy Customers' },
          ].map((stat) => (
            <div key={stat.label} className="hero-stat">
              <span className="stat-emoji">{stat.emoji}</span>
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 7rem 0 4rem;
          background: radial-gradient(ellipse 100% 80% at 50% 0%, rgba(255,107,43,0.08) 0%, transparent 70%);
        }

        .hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 50% at 20% 30%, rgba(255,45,120,0.06) 0%, transparent 60%),
            radial-gradient(ellipse 50% 40% at 80% 70%, rgba(17,138,178,0.05) 0%, transparent 60%);
          pointer-events: none;
        }

        .particles {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .particle {
          position: absolute;
          opacity: 0.12;
          animation: float var(--duration, 5s) ease-in-out infinite;
          filter: blur(0.5px);
          user-select: none;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          33% { transform: translateY(-20px) rotate(5deg) scale(1.05); }
          66% { transform: translateY(-10px) rotate(-3deg) scale(0.98); }
        }

        .hero-content {
          position: relative;
          z-index: 1;
          text-align: center;
          max-width: 760px;
          margin: 0 auto;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 107, 43, 0.1);
          border: 1px solid rgba(255, 107, 43, 0.25);
          border-radius: var(--radius-full);
          padding: 0.375rem 1rem;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--color-primary-light);
          margin-bottom: 1.75rem;
          letter-spacing: 0.02em;
        }

        .hero-heading {
          font-family: var(--font-heading);
          font-size: clamp(2.5rem, 8vw, 5rem);
          font-weight: 900;
          line-height: 1.05;
          color: var(--text-primary);
          margin-bottom: 1.25rem;
          letter-spacing: -0.03em;
        }

        .hero-subheading {
          font-size: clamp(1rem, 2.5vw, 1.2rem);
          color: var(--text-secondary);
          max-width: 560px;
          margin: 0 auto 2.5rem;
          line-height: 1.7;
        }

        .hero-search {
          margin-bottom: 1.25rem;
        }

        .search-wrapper {
          display: flex;
          align-items: center;
          gap: 0;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-xl);
          backdrop-filter: var(--glass-blur);
          padding: 0.5rem 0.5rem 0.5rem 1.25rem;
          transition: border-color var(--transition-base), box-shadow var(--transition-base);
          max-width: 580px;
          margin: 0 auto;
        }

        .search-wrapper:focus-within {
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(255,107,43,0.12), var(--shadow-glow);
        }

        .search-icon {
          color: var(--text-muted);
          flex-shrink: 0;
          margin-right: 0.75rem;
        }

        .search-input {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-size: 0.95rem;
          font-family: var(--font-body);
          padding: 0.5rem 0;
        }

        .search-input::placeholder {
          color: var(--text-muted);
        }

        .search-btn {
          flex-shrink: 0;
          border-radius: var(--radius-lg);
          padding: 0.625rem 1.25rem;
          gap: 0.375rem;
          font-size: 0.9rem;
        }

        .hero-popular {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 2rem;
        }

        .popular-label {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .popular-tag {
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-full);
          padding: 0.25rem 0.875rem;
          font-size: 0.8rem;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-base);
          font-family: var(--font-body);
        }

        .popular-tag:hover {
          background: rgba(255,107,43,0.08);
          border-color: rgba(255,107,43,0.3);
          color: var(--color-primary-light);
        }

        .hero-cta {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 3rem;
        }

        .hero-stats {
          display: flex;
          justify-content: center;
          gap: 2rem;
          flex-wrap: wrap;
          padding: 1.5rem 2rem;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-xl);
          backdrop-filter: var(--glass-blur);
          max-width: 560px;
          margin: 0 auto;
        }

        .hero-stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.2rem;
        }

        .stat-emoji { font-size: 1.4rem; }

        .stat-value {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .stat-label {
          font-size: 0.72rem;
          color: var(--text-muted);
          font-weight: 500;
        }
      `}</style>
    </section>
  );
}
