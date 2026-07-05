'use client';

import { useRouter } from 'next/navigation';

const CUISINES = [
  { emoji: '🍕', label: 'Italian', query: 'Italian' },
  { emoji: '🍔', label: 'Fast Food', query: 'Fast Food' },
  { emoji: '🍣', label: 'Japanese', query: 'Japanese' },
  { emoji: '🍛', label: 'Indian', query: 'Indian' },
  { emoji: '🥗', label: 'Healthy', query: 'Healthy' },
  { emoji: '🥡', label: 'Chinese', query: 'Chinese' },
  { emoji: '🌮', label: 'Mexican', query: 'Mexican' },
  { emoji: '🍜', label: 'Thai', query: 'Thai' },
];

export default function CuisineCarousel() {
  const router = useRouter();

  return (
    <section className="cuisine-section">
      <div className="container">
        <div className="cuisine-header">
          <h2 className="section-heading">Browse by Cuisine</h2>
          <p className="section-subheading">
            Find exactly what you&apos;re craving today
          </p>
        </div>

        <div className="cuisine-track-wrapper">
          <div className="cuisine-track">
            {CUISINES.map((c, i) => (
              <button
                key={c.label}
                className="cuisine-chip animate-fade-in"
                style={{ animationDelay: `${i * 0.07}s` }}
                onClick={() => router.push(`/restaurants?cuisine=${encodeURIComponent(c.query)}`)}
                aria-label={`Browse ${c.label} restaurants`}
              >
                <span className="cuisine-emoji">{c.emoji}</span>
                <span className="cuisine-label">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .cuisine-section {
          padding: var(--space-3xl) 0 var(--space-2xl);
        }

        .cuisine-header {
          text-align: center;
          margin-bottom: var(--space-2xl);
        }

        .cuisine-track-wrapper {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
          padding-bottom: 0.5rem;
        }

        .cuisine-track-wrapper::-webkit-scrollbar {
          display: none;
        }

        .cuisine-track {
          display: flex;
          gap: 1rem;
          min-width: max-content;
          justify-content: center;
          flex-wrap: wrap;
          padding: 0.5rem;
        }

        @media (max-width: 768px) {
          .cuisine-track {
            justify-content: flex-start;
            flex-wrap: nowrap;
          }
        }

        .cuisine-chip {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.625rem;
          padding: 1.25rem 1.5rem;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-xl);
          cursor: pointer;
          transition: all var(--transition-spring);
          min-width: 100px;
          font-family: var(--font-body);
        }

        .cuisine-chip:hover {
          background: rgba(255, 107, 43, 0.08);
          border-color: rgba(255, 107, 43, 0.35);
          transform: translateY(-6px) scale(1.04);
          box-shadow: var(--shadow-glow);
        }

        .cuisine-emoji {
          font-size: 2.25rem;
          transition: transform var(--transition-spring);
        }

        .cuisine-chip:hover .cuisine-emoji {
          transform: scale(1.15);
        }

        .cuisine-label {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
          transition: color var(--transition-fast);
        }

        .cuisine-chip:hover .cuisine-label {
          color: var(--color-primary-light);
        }
      `}</style>
    </section>
  );
}
