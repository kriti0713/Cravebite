import { prisma } from '@/lib/db';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RestaurantDetailClient from '@/components/RestaurantDetailClient';
import { notFound } from 'next/navigation';
import { Star, Clock, MapPin, Award } from 'lucide-react';
import type { Metadata } from 'next';

interface RestaurantPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: RestaurantPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: resolvedParams.slug },
  });

  return {
    title: restaurant ? `${restaurant.name} | CraveBite` : 'Restaurant Not Found',
    description: restaurant 
      ? `Order food online from ${restaurant.name}. View menu, reviews, rating and location.`
      : 'Browse the best restaurants on CraveBite.',
  };
}

export default async function RestaurantDetailPage({ params }: RestaurantPageProps) {
  const resolvedParams = await params;
  
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: resolvedParams.slug },
    include: {
      menuItems: {
        where: { available: true },
        orderBy: { category: 'asc' },
      },
    },
  });

  if (!restaurant) {
    notFound();
  }

  return (
    <div className="detail-page-wrapper">
      <Navbar />

      {/* Restaurant Header Banner */}
      <header className="restaurant-banner">
        <div className="banner-bg" style={{
          background: `linear-gradient(135deg, rgba(26,10,15,0.9) 0%, rgba(10,15,26,0.95) 100%)`
        }} />
        
        <div className="container banner-content animate-fade-in">
          <div className="banner-details">
            <div className="banner-meta">
              {restaurant.isPremium && (
                <span className="badge badge-premium">
                  <Award size={12} /> Premium Partner
                </span>
              )}
              <span className="cuisine-badge">{restaurant.cuisine}</span>
            </div>

            <h1 className="restaurant-name-title">{restaurant.name}</h1>

            <div className="restaurant-info-row">
              <div className="info-item">
                <Star size={16} className="star-icon" />
                <span className="info-value">{restaurant.rating.toFixed(1)}</span>
                <span className="info-label">Rating</span>
              </div>
              <div className="info-divider" />
              <div className="info-item">
                <Clock size={16} />
                <span className="info-value">{restaurant.deliveryTime} mins</span>
                <span className="info-label">Delivery Time</span>
              </div>
              <div className="info-divider" />
              <div className="info-item">
                <MapPin size={16} />
                <span className="info-value address-span">{restaurant.address}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Menu / Checkout grid */}
      <main className="container section">
        <RestaurantDetailClient
          restaurant={restaurant}
          menuItems={restaurant.menuItems}
        />
      </main>

      <Footer />
    </div>
  );
}
