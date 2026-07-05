'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Star, Clock, Award, Filter, RefreshCw } from 'lucide-react';

interface MenuItem {
  isVeg: boolean;
}

interface Restaurant {
  id: string;
  name: string;
  slug: string;
  address: string;
  rating: number;
  cuisine: string;
  coverImage: string | null;
  deliveryTime: number;
  isPremium: boolean;
  menuItems: MenuItem[];
}

interface CatalogProps {
  restaurants: Restaurant[];
  initialSearch?: string;
  initialCuisine?: string;
}

const CUISINES = ['All', 'Italian', 'Indian', 'Chinese', 'Fast Food', 'Healthy', 'Japanese', 'Thai', 'Mexican'];

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=500";

export default function RestaurantCatalog({
  restaurants,
  initialSearch = '',
  initialCuisine = 'All',
}: CatalogProps) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedCuisine, setSelectedCuisine] = useState(initialCuisine);
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating'); // 'rating' | 'deliveryTime' | 'name'

  // Filter & Sort logic
  const filteredRestaurants = useMemo(() => {
    return restaurants
      .filter((r) => {
        const matchesSearch =
          r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.cuisine.toLowerCase().includes(search.toLowerCase()) ||
          r.address.toLowerCase().includes(search.toLowerCase());

        const matchesCuisine =
          selectedCuisine === 'All' ||
          r.cuisine.toLowerCase() === selectedCuisine.toLowerCase();

        const matchesVeg = !vegOnly || r.menuItems.some((item) => item.isVeg);

        return matchesSearch && matchesCuisine && matchesVeg;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'deliveryTime') return a.deliveryTime - b.deliveryTime;
        return a.name.localeCompare(b.name);
      });
  }, [restaurants, search, selectedCuisine, vegOnly, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setSelectedCuisine('All');
    setVegOnly(false);
    setSortBy('rating');
  };

  // Generates a stable, valid hue (0-360) from the restaurant name instead of
  // multiplying name length directly, which could overflow the valid rgba range.
  const getPlaceholderGradient = (name: string) => {
    const hue = (name.length * 37) % 360;
    return `linear-gradient(135deg, hsla(${hue}, 70%, 50%, 0.45) 0%, rgba(255, 45, 120, 0.3) 100%)`;
  };

  return (
    <div className="catalog-wrapper">
      {/* Filtering Section */}
      <div className="filters-panel glass-panel animate-fade-in">
        <div className="search-bar-wrapper">
          <Search size={18} className="search-bar-icon" />
          <input
            id="catalog-search"
            type="text"
            className="input-field search-bar-input"
            placeholder="Search by restaurant, dish or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search catalog"
          />
        </div>

        <div className="filters-row">
          {/* Cuisine pills */}
          <div className="cuisine-filters">
            {CUISINES.map((cuisine) => (
              <button
                key={cuisine}
                className={`cuisine-pill ${selectedCuisine === cuisine ? 'active' : ''}`}
                onClick={() => setSelectedCuisine(cuisine)}
              >
                {cuisine}
              </button>
            ))}
          </div>

          <div className="filters-controls">
            {/* Veg toggle */}
            <label className="toggle-wrapper" htmlFor="veg-only-checkbox">
              <input
                id="veg-only-checkbox"
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
              />
              <span className="toggle-slider"></span>
              <span className="toggle-label">Veg Options</span>
            </label>

            {/* Sort Dropdown */}
            <div className="sort-wrapper">
              <span className="sort-label">Sort By:</span>
              <select
                id="sort-select"
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort restaurants"
              >
                <option value="rating">Top Rated ⭐</option>
                <option value="deliveryTime">Fastest Delivery ⚡</option>
                <option value="name">Alphabetical 🔤</option>
              </select>
            </div>

            {/* Reset Button */}
            <button className="btn btn-secondary btn-sm reset-btn" onClick={resetFilters}>
              <RefreshCw size={14} /> <span className="hide-mobile">Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid Results */}
      <div className="catalog-results-header">
        <p className="results-count">
          Showing {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? 's' : ''}
        </p>
      </div>

      {filteredRestaurants.length === 0 ? (
        <div className="no-results glass-panel animate-scale-in">
          <span className="no-results-icon">🔍</span>
          <h3>No Restaurants Found</h3>
          <p>Try refining your search terms or resetting filters.</p>
          <button className="btn btn-primary mt-md" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-responsive animate-fade-in">
          {filteredRestaurants.map((restaurant) => (
            <Link
              key={restaurant.id}
              href={`/restaurants/${restaurant.slug}`}
              className="restaurant-card card"
            >
              <div className="card-image-wrapper">
                {restaurant.coverImage ? (
                  <img
                    src={restaurant.coverImage}
                    alt={restaurant.name}
                    className="restaurant-catalog-img"
                    loading="lazy"
                    onError={(e) => {
                      const img = e.currentTarget;
                      // Prevent infinite retry loop if the fallback itself ever fails
                      img.onerror = null;
                      img.src = FALLBACK_IMAGE;
                    }}
                  />
                ) : (
                  <div
                    className="card-image-placeholder"
                    style={{ background: getPlaceholderGradient(restaurant.name) }}
                  >
                    <div className="placeholder-text">{restaurant.cuisine}</div>
                  </div>
                )}
                {restaurant.isPremium && (
                  <span className="badge badge-premium premium-badge">
                    <Award size={12} /> Premium
                  </span>
                )}
                <span className="badge badge-primary time-badge">
                  <Clock size={12} /> {restaurant.deliveryTime} mins
                </span>
              </div>

              <div className="card-content">
                <div className="card-header-row">
                  <h3 className="restaurant-title">{restaurant.name}</h3>
                  <div className="rating-badge">
                    <Star size={14} className="star-icon" />
                    <span>{restaurant.rating.toFixed(1)}</span>
                  </div>
                </div>

                <p className="cuisine-text">{restaurant.cuisine}</p>
                <p className="address-text">{restaurant.address}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <style jsx>{`
        .catalog-wrapper {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .filters-panel {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .search-bar-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-bar-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-muted);
        }

        .search-bar-input {
          padding-left: 2.75rem;
          font-size: 0.95rem;
        }

        .filters-row {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .cuisine-filters {
          display: flex;
          gap: 0.5rem;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 0.25rem;
        }

        .cuisine-filters::-webkit-scrollbar {
          display: none;
        }

        .cuisine-pill {
          padding: 0.375rem 1rem;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-full);
          font-family: var(--font-body);
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
          white-space: nowrap;
          transition: all var(--transition-fast);
        }

        .cuisine-pill:hover, .cuisine-pill.active {
          background: var(--gradient-primary);
          border-color: transparent;
          color: white;
          box-shadow: 0 4px 12px rgba(255, 107, 43, 0.25);
        }

        .filters-controls {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .toggle-wrapper {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .toggle-wrapper input {
          display: none;
        }

        .toggle-slider {
          position: relative;
          width: 36px;
          height: 20px;
          background-color: var(--bg-elevated);
          border: 1px solid var(--border-default);
          border-radius: var(--radius-full);
          transition: var(--transition-base);
        }

        .toggle-slider::before {
          content: '';
          position: absolute;
          width: 14px;
          height: 14px;
          left: 2px;
          bottom: 2px;
          background-color: var(--text-secondary);
          border-radius: 50%;
          transition: var(--transition-base);
        }

        input:checked + .toggle-slider {
          background-color: rgba(6, 214, 160, 0.2);
          border-color: #06d6a0;
        }

        input:checked + .toggle-slider::before {
          transform: translateX(16px);
          background-color: #06d6a0;
        }

        .toggle-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .sort-wrapper {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .sort-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .sort-select {
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          padding: 0.375rem 0.75rem;
          font-size: 0.85rem;
          font-weight: 500;
          outline: none;
        }

        .reset-btn {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 0.375rem;
        }

        .catalog-results-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .results-count {
          font-size: 0.9rem;
          color: var(--text-secondary);
          font-weight: 500;
        }

        .no-results {
          text-align: center;
          padding: 4rem 2rem;
        }

        .no-results-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
          display: block;
        }

        .restaurant-card {
          display: flex;
          flex-direction: column;
          height: 100%;
          text-decoration: none;
        }

        .card-image-wrapper {
          position: relative;
          width: 100%;
          height: 180px;
          overflow: hidden;
          background: #222;
        }

        .restaurant-catalog-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform var(--transition-base);
        }

        .restaurant-card:hover .restaurant-catalog-img {
          transform: scale(1.05);
        }

        .card-image-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .placeholder-text {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 800;
          color: white;
          text-shadow: 0 4px 8px rgba(0,0,0,0.5);
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .premium-badge {
          position: absolute;
          top: 0.75rem;
          left: 0.75rem;
          z-index: 2;
        }

        .time-badge {
          position: absolute;
          bottom: 0.75rem;
          right: 0.75rem;
          z-index: 2;
          background: rgba(10,10,15,0.85);
          backdrop-filter: blur(8px);
        }

        .card-content {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }

        .card-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 0.75rem;
          margin-bottom: 0.375rem;
        }

        .restaurant-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.3;
        }

        .rating-badge {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          background: rgba(255, 209, 102, 0.12);
          border: 1px solid rgba(255, 209, 102, 0.2);
          color: var(--color-accent);
          padding: 0.2rem 0.5rem;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          font-weight: 700;
        }

        .star-icon {
          fill: var(--color-accent);
        }

        .cuisine-text {
          font-size: 0.85rem;
          color: var(--color-primary-light);
          font-weight: 600;
          margin-bottom: 0.75rem;
        }

        .address-text {
          font-size: 0.8rem;
          color: var(--text-muted);
          line-height: 1.4;
          margin-top: auto;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .mt-md {
          margin-top: 1rem;
        }
      `}</style>
    </div>
  );
}