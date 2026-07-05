import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import CuisineCarousel from '@/components/CuisineCarousel';
import Footer from '@/components/Footer';
import {prisma} from '@/lib/db';
import Link from 'next/link';
import {Star, Clock, Award} from 'lucide-react';

export const revalidate = 60; // Revalidate page every 60s

export default async function Home() { // Fetch top-rated restaurants and include their menu item food images
    const topRestaurants = await prisma.restaurant.findMany({
        take: 6,
        include: {
            menuItems: {
                select: {
                    imageUrl: true, // Grabs the individual food items
                }
            }
        },
        orderBy: {
            rating: 'desc'
        }
    });

    return (
        <div className="home-wrapper">
            <Navbar/>
            <HeroSection/>
            <CuisineCarousel/> {/* Popular Restaurants Section */}
            <section className="restaurants-section section-sm">
                <div className="container">
                    <div className="section-header-row">
                        <div>
                            <h2 className="section-heading">Popular Restaurants Near You</h2>
                            <p className="section-subheading">
                                Top-rated dining spots delivered straight to your door
                            </p>
                        </div>
                        <Link href="/restaurants" className="btn btn-secondary">
                            View All Restaurants
                        </Link>
                    </div>

                    {
                    topRestaurants.length === 0 ? (
                        <div className="empty-state glass-panel">
                            <span className="empty-emoji">🍽️</span>
                            <h3>No Restaurants Loaded</h3>
                            <p>Run migrations and database seeding to populate the data.</p>
                            <Link href="/restaurants" className="btn btn-primary mt-md">
                                Browse Catalog
                            </Link>
                        </div>
                    ) : (
                        <div className="grid-responsive">
                            {
                            topRestaurants.map((restaurant) => (
                                <Link key={
                                        restaurant.id
                                    }
                                    href={
                                        `/restaurants/${
                                            restaurant.slug
                                        }`
                                    }
                                    className="restaurant-card card">
                                    <div className="card-image-wrapper">
                                        {/* Checks if food items exist, then renders the first food item image */}
                                        {
                                        restaurant.menuItems && restaurant.menuItems[0]?.imageUrl ? (
                                            <img
                                                src={restaurant.menuItems[0].imageUrl}
                                                alt={restaurant.name}
                                                className="food-item-home-img"
                                                loading="lazy"
                                            />
                                        ) : (
                                            /* Fallback pattern gradient if image is placeholder/missing */ <div className="card-image-placeholder">
                                                <div className="placeholder-text">
                                                    {
                                                    restaurant.cuisine
                                                }</div>
                                            </div>
                                        )
                                    }

                                        {
                                        restaurant.isPremium && (
                                            <span className="badge badge-premium premium-badge">
                                                <Award size={12}/>
                                                Premium
                                            </span>
                                        )
                                    }
                                        <span className="badge badge-primary time-badge">
                                            <Clock size={12}/> {
                                            restaurant.deliveryTime
                                        }
                                            mins
                                        </span>
                                    </div>

                                    <div className="card-content">
                                        <div className="card-header-row">
                                            <h3 className="restaurant-title">
                                                {
                                                restaurant.name
                                            }</h3>
                                            <div className="rating-badge">
                                                <Star size={14}
                                                    className="star-icon"/>
                                                <span>{
                                                    restaurant.rating.toFixed(1)
                                                }</span>
                                            </div>
                                        </div>

                                        <p className="cuisine-text">
                                            {
                                            restaurant.cuisine
                                        }</p>
                                        <p className="address-text">
                                            {
                                            restaurant.address
                                        }</p>
                                    </div>
                                </Link>
                            ))
                        } </div>
                    )
                } </div>
            </section>

            <Footer/>
        </div>
    );
}