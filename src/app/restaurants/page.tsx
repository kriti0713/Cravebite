import {prisma} from '@/lib/db';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RestaurantCatalog from '@/components/RestaurantCatalog';
import type {Metadata}
from 'next';

export const metadata: Metadata = {
    title: 'Browse Restaurants | CraveBite',
    description: 'Explore the best restaurants and cuisines in your area. Order now!'
};

interface SearchParamsProps {
    searchParams: Promise < {
        search?: string;
        cuisine?: string;
    } >;
}

export default async function RestaurantsPage({searchParams} : SearchParamsProps) {
    const resolvedParams = await searchParams;
    const initialSearch = resolvedParams.search || '';
    const initialCuisine = resolvedParams.cuisine || 'All';

    // Fetch all restaurants and include menuItems so the client component can filter Veg options
    const restaurants = await prisma.restaurant.findMany({
        include: {
            menuItems: {
                select: {
                    id: true,
                    isVeg: true,
                    name: true,
                    description: true,
                    price: true,
                    imageUrl: true,
                    available: true
                }
            }
        },
        orderBy: {
            rating: 'desc'
        }
    });

    return (
        <div className="catalog-page-wrapper">
            <Navbar/>

            <main className="catalog-main container section">
                <header className="catalog-header">
                    <h1 className="section-heading">All Restaurants</h1>
                    <p className="section-subheading">
                        Browse through our handpicked selection of top eateries and kitchens
                    </p>
                </header>

                <RestaurantCatalog restaurants={restaurants}
                    initialSearch={initialSearch}
                    initialCuisine={initialCuisine}/>
            </main>

            <Footer/>
        </div>
    );
}
