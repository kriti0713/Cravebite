import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Authentication | CraveBite',
  description: 'Sign in or create your CraveBite account to start ordering delicious food.',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-layout">
      <div className="auth-left">
        <div className="auth-left-overlay" />
        <div className="auth-left-content">
          <div className="auth-brand">
            <span className="auth-logo">🍔</span>
            <span className="auth-brand-name">CraveBite</span>
          </div>
          <h1 className="auth-tagline">
            Cravings<br />
            <span className="text-gradient">Delivered Fast</span>
          </h1>
          <p className="auth-desc">
            Discover 1000+ restaurants, cuisines from around the world, 
            and get your favorite meals at your doorstep in minutes.
          </p>
          <div className="auth-stats">
            <div className="auth-stat">
              <span className="auth-stat-number">50K+</span>
              <span className="auth-stat-label">Happy Customers</span>
            </div>
            <div className="auth-stat">
              <span className="auth-stat-number">1000+</span>
              <span className="auth-stat-label">Restaurants</span>
            </div>
            <div className="auth-stat">
              <span className="auth-stat-number">20 min</span>
              <span className="auth-stat-label">Avg. Delivery</span>
            </div>
          </div>
          <div className="auth-food-emojis">
            <span className="food-float" style={{ '--delay': '0s', '--x': '10%', '--y': '20%' } as any}>🍕</span>
            <span className="food-float" style={{ '--delay': '0.8s', '--x': '75%', '--y': '15%' } as any}>🍣</span>
            <span className="food-float" style={{ '--delay': '1.6s', '--x': '20%', '--y': '70%' } as any}>🌮</span>
            <span className="food-float" style={{ '--delay': '0.4s', '--x': '80%', '--y': '65%' } as any}>🍜</span>
            <span className="food-float" style={{ '--delay': '1.2s', '--x': '50%', '--y': '85%' } as any}>🍰</span>
          </div>
        </div>
      </div>
      <div className="auth-right">
        {children}
      </div>
    </div>
  );
}
