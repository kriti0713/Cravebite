'use client';

import { useState, useMemo } from 'react';
import { useCart } from '@/context/CartContext';
import { Star, Clock, MapPin, Award, Plus, Check, ShoppingCart } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  isVeg: boolean;
  imageUrl: string | null;
  available: boolean;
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
}

interface DetailClientProps {
  restaurant: Restaurant;
  menuItems: MenuItem[];
}

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=500";

export default function RestaurantDetailClient({ restaurant, menuItems }: DetailClientProps) {
  const { addToCart, cartItems } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [addedItemIds, setAddedItemIds] = useState<Record<string, boolean>>({});

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = menuItems.map((item) => item.category);
    return ['All', ...Array.from(new Set(cats))];
  }, [menuItems]);

  // Filtered menu items
  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return menuItems;
    return menuItems.filter((item) => item.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  const handleAddToCart = (item: MenuItem) => {
    addToCart(item, restaurant.id, restaurant.name);

    // Quick micro-animation feedback
    setAddedItemIds((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedItemIds((prev) => ({ ...prev, [item.id]: false }));
    }, 1500);
  };

  const getItemQuantity = (itemId: string) => {
    const cartItem = cartItems.find((i) => i.id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  // Generates a stable hue from the restaurant name for the placeholder gradient
  const getPlaceholderGradient = (name: string) => {
    const hue = (name.length * 37) % 360;
    return `linear-gradient(135deg, hsla(${hue}, 70%, 50%, 0.45) 0%, rgba(255, 107, 43, 0.2) 100%)`;
  };

  return (
    <div className="restaurant-detail-grid">
      {/* Sidebar categories */}
      <aside className="categories-sidebar glass-panel animate-fade-in-left">
        <h3 className="sidebar-title">Menu Categories</h3>
        <ul className="categories-list">
          {categories.map((cat) => {
            const count = cat === 'All'
              ? menuItems.length
              : menuItems.filter(i => i.category === cat).length;
            return (
              <li key={cat}>
                <button
                  className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <span className="category-name">{cat}</span>
                  <span className="category-count">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Menu items listing */}
      <div className="menu-items-section animate-fade-in">
        <div className="section-title-row">
          <h2 className="category-title">{selectedCategory} Dishes</h2>
          <span className="dishes-count">{filteredItems.length} items available</span>
        </div>

        <div className="menu-grid">
          {filteredItems.map((item) => {
            const quantity = getItemQuantity(item.id);
            const isAdded = addedItemIds[item.id];

            return (
              <div key={item.id} className="menu-card glass-panel animate-scale-in">
                <div className="menu-card-body">
                  <div className="menu-info">
                    <div className="menu-veg-row">
                      <span className={`veg-indicator ${item.isVeg ? 'veg' : 'non-veg'}`} title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}></span>
                      <span className="menu-category-tag">{item.category}</span>
                    </div>
                    <h3 className="menu-item-name">{item.name}</h3>
                    <p className="menu-item-desc">{item.description}</p>
                    <div className="menu-price-row">
                      <span className="menu-price">₹{item.price}</span>
                    </div>
                  </div>

                  <div className="menu-action-col">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="menu-item-img"
                        loading="lazy"
                        onError={(e) => {
                          const img = e.currentTarget;
                          img.onerror = null; // prevent infinite retry loop
                          img.src = FALLBACK_IMAGE;
                        }}
                      />
                    ) : (
                      <div
                        className="menu-item-img-placeholder"
                        style={{ background: getPlaceholderGradient(restaurant.name) }}
                      >
                        <span className="dish-icon">🍲</span>
                      </div>
                    )}

                    <div className="add-btn-wrapper">
                      {item.available ? (
                        <button
                          className={`btn add-to-cart-btn ${quantity > 0 ? 'btn-outline' : 'btn-primary'} ${isAdded ? 'btn-success' : ''}`}
                          onClick={() => handleAddToCart(item)}
                          disabled={isAdded}
                        >
                          {isAdded ? (
                            <><Check size={14} /> Added</>
                          ) : quantity > 0 ? (
                            <>In Cart ({quantity})</>
                          ) : (
                            <><Plus size={14} /> Add</>
                          )}
                        </button>
                      ) : (
                        <span className="badge badge-error out-of-stock">Sold Out</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .restaurant-detail-grid {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 2rem;
          align-items: start;
        }

        @media (max-width: 992px) {
          .restaurant-detail-grid {
            grid-template-columns: 1fr;
          }
        }

        .categories-sidebar {
          padding: 1.5rem;
          position: sticky;
          top: 6rem;
        }

        .sidebar-title {
          font-family: var(--font-heading);
          font-size: 1.15rem;
          font-weight: 800;
          margin-bottom: 1.25rem;
          color: var(--text-primary);
          border-bottom: 1px solid var(--border-subtle);
          padding-bottom: 0.75rem;
        }

        .categories-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        @media (max-width: 992px) {
          .categories-sidebar {
            position: relative;
            top: 0;
            margin-bottom: 1rem;
          }
          .categories-list {
            flex-direction: row;
            overflow-x: auto;
            scrollbar-width: none;
            padding-bottom: 0.25rem;
          }
          .categories-list::-webkit-scrollbar {
            display: none;
          }
        }

        .category-btn {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          padding: 0.625rem 0.875rem;
          border-radius: var(--radius-md);
          font-family: var(--font-body);
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
          text-align: left;
        }

        @media (max-width: 992px) {
          .category-btn {
            width: auto;
            white-space: nowrap;
            gap: 0.5rem;
          }
        }

        .category-btn:hover {
          background: var(--glass-bg);
          color: var(--text-primary);
        }

        .category-btn.active {
          background: rgba(255, 107, 43, 0.1);
          color: var(--color-primary-light);
          border: 1px solid rgba(255, 107, 43, 0.2);
        }

        .category-count {
          font-size: 0.75rem;
          background: var(--bg-elevated);
          padding: 0.15rem 0.4rem;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
        }

        .category-btn.active .category-count {
          background: var(--color-primary);
          color: white;
        }

        .menu-items-section {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .section-title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-subtle);
          padding-bottom: 0.75rem;
        }

        .category-title {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .dishes-count {
          font-size: 0.85rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .menu-grid {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .menu-card {
          padding: 1.5rem;
          transition: border-color var(--transition-base), transform var(--transition-base);
        }

        .menu-card:hover {
          border-color: rgba(255, 107, 43, 0.25);
          transform: translateY(-2px);
        }

        .menu-card-body {
          display: flex;
          justify-content: space-between;
          gap: 1.5rem;
          align-items: center;
        }

        @media (max-width: 576px) {
          .menu-card-body {
            flex-direction: column-reverse;
            align-items: flex-start;
            gap: 1rem;
          }
          .menu-action-col {
            width: 100%;
            flex-direction: row-reverse;
            justify-content: space-between;
            align-items: center;
          }
        }

        .menu-info {
          flex: 1;
        }

        .menu-veg-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .menu-category-tag {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          font-weight: 600;
        }

        .menu-item-name {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.375rem;
        }

        .menu-item-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 1rem;
        }

        .menu-price {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--color-primary-light);
        }

        .menu-action-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          flex-shrink: 0;
        }

        .menu-item-img,
        .menu-item-img-placeholder {
          width: 110px;
          height: 100px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--glass-border);
        }

        .menu-item-img {
          object-fit: cover;
          display: block;
        }

        .menu-item-img-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .dish-icon {
          font-size: 2rem;
          opacity: 0.8;
        }

        .add-btn-wrapper {
          width: 100%;
          display: flex;
          justify-content: center;
        }

        .add-to-cart-btn {
          width: 100px;
          font-size: 0.8rem;
          padding: 0.45rem 0;
          border-radius: var(--radius-md);
        }

        .out-of-stock {
          font-size: 0.7rem;
        }
      `}</style>
    </div>
  );
}