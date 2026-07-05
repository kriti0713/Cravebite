import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();

  // ===================== RESTAURANTS =====================

  const pizzaPalace = await prisma.restaurant.create({
    data: {
      name: "Pizza Palace",
      slug: "pizza-palace",
      address: "12, Connaught Place, New Delhi, 110001",
      rating: 4.7,
      cuisine: "Italian",
      coverImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80",
      deliveryTime: 25,
      isPremium: true,
    },
  });

  const spiceGarden = await prisma.restaurant.create({
    data: {
      name: "Spice Garden",
      slug: "spice-garden",
      address: "45, MG Road, Bangalore, 560001",
      rating: 4.5,
      cuisine: "Indian",
      coverImage: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80",
      deliveryTime: 35,
      isPremium: false,
    },
  });

  const dragonWok = await prisma.restaurant.create({
    data: {
      name: "Dragon Wok",
      slug: "dragon-wok",
      address: "78, Linking Road, Mumbai, 400050",
      rating: 4.3,
      cuisine: "Chinese",
      coverImage: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80",
      deliveryTime: 30,
      isPremium: false,
    },
  });

  const burgerBarn = await prisma.restaurant.create({
    data: {
      name: "Burger Barn",
      slug: "burger-barn",
      address: "23, Anna Salai, Chennai, 600002",
      rating: 4.6,
      cuisine: "Fast Food",
      coverImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80",
      deliveryTime: 20,
      isPremium: true,
    },
  });

  const greenBowl = await prisma.restaurant.create({
    data: {
      name: "Green Bowl",
      slug: "green-bowl",
      address: "56, Jubilee Hills, Hyderabad, 500033",
      rating: 4.4,
      cuisine: "Healthy",
      coverImage: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80",
      deliveryTime: 40,
      isPremium: false,
    },
  });

  const sushiSensei = await prisma.restaurant.create({
    data: {
      name: "Sushi Sensei",
      slug: "sushi-sensei",
      address: "89, Koregaon Park, Pune, 411001",
      rating: 4.8,
      cuisine: "Japanese",
      coverImage: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80",
      deliveryTime: 45,
      isPremium: true,
    },
  });

  const thaiFusion = await prisma.restaurant.create({
    data: {
      name: "Thai Fusion",
      slug: "thai-fusion",
      address: "34, Salt Lake, Kolkata, 700064",
      rating: 4.2,
      cuisine: "Thai",
      coverImage: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=600&q=80",
      deliveryTime: 38,
      isPremium: false,
    },
  });

  const mexicanFiesta = await prisma.restaurant.create({
    data: {
      name: "Mexican Fiesta",
      slug: "mexican-fiesta",
      address: "67, Indiranagar, Bangalore, 560038",
      rating: 4.5,
      cuisine: "Mexican",
      coverImage: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80",
      deliveryTime: 32,
      isPremium: false,
    },
  });

  // ===================== MENU ITEMS =====================

  // Pizza Palace
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: pizzaPalace.id,
        name: "Margherita Classic",
        description: "Fresh mozzarella, tomato sauce, basil leaves on thin crust",
        price: 349,
        category: "Pizza",
        imageUrl: "/images/food/italian/Margrita classic.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Pepperoni Feast",
        description: "Double pepperoni, mozzarella, oregano on thick crust",
        price: 449,
        imageUrl: "/images/food/italian/pepperoni.jpg",
        category: "Pizza",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Truffle Mushroom Pizza",
        description: "Wild mushrooms, truffle oil, parmesan, rocket leaves",
        price: 549,
        imageUrl: "/images/food/italian/mushroom truffle.jpg",
        category: "Pizza",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Garlic Bread",
        description: "Toasted garlic butter bread with herbs",
        price: 129,
        imageUrl: "/images/food/italian/Garlic bread.jpg",
        category: "Starters",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Caesar Salad",
        description: "Romaine lettuce, croutons, parmesan, caesar dressing",
        price: 229,
        imageUrl: "/images/food/italian/Caesar salad.jpg",
        category: "Starters",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Pasta Arrabiata",
        description: "Penne with spicy tomato sauce and fresh herbs",
        price: 299,
        imageUrl: "/images/food/italian/Pasta arabiata.jpg",
        category: "Mains",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Tiramisu",
        description: "Classic Italian dessert with espresso and mascarpone",
        price: 199,
        imageUrl: "/images/food/italian/tiramisu.jpg",
        category: "Desserts",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: pizzaPalace.id,
        name: "Sparkling Lemonade",
        description: "Freshly squeezed lemon with sparkling water and mint",
        price: 89,
        imageUrl: "/images/food/italian/Sparkling Leamonade.jpg",
        category: "Beverages",
        isVeg: true,
        available: true,
      },
    ],
  });

  // Spice Garden
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: spiceGarden.id,
        name: "Paneer Tikka",
        description: "Marinated cottage cheese grilled in tandoor with spices",
        price: 299,
        imageUrl: "/images/food/indian/paneer.jpg",
        category: "Starters",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Chicken Tikka",
        description: "Tender chicken marinated in yogurt and spices, grilled to perfection",
        price: 349,
        category: "Starters",
        imageUrl: "/images/food/indian/chicken tikka.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Dal Makhani",
        description: "Slow-cooked black lentils in rich buttery tomato gravy",
        price: 249,
        category: "Mains",
        imageUrl: "/images/food/indian/daal makhani.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Butter Chicken",
        description: "Tender chicken in creamy tomato-based sauce with aromatic spices",
        price: 349,
        category: "Mains",
        imageUrl: "/images/food/indian/butter chicken.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Biryani Royale",
        description: "Fragrant basmati rice layered with spiced chicken and saffron",
        price: 399,
        category: "Mains",
        imageUrl: "/images/food/indian/biryani.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Garlic Naan",
        description: "Soft leavened bread with garlic and butter",
        price: 79,
        category: "Breads",
        imageUrl: "/images/food/indian/garlic naan.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Gulab Jamun",
        description: "Soft khoya dumplings soaked in rose sugar syrup",
        price: 129,
        category: "Desserts",
        imageUrl: "/images/food/indian/gulab jamun.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Mango Lassi",
        description: "Chilled yogurt drink blended with fresh Alphonso mangoes",
        price: 99,
        category: "Beverages",
        imageUrl: "/images/food/indian/mango.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: spiceGarden.id,
        name: "Masala Chai",
        description: "Traditional spiced Indian tea with ginger and cardamom",
        price: 59,
        category: "Beverages",
        imageUrl: "/images/food/indian/chai.jpg",
        isVeg: true,
        available: true,
      },
    ],
  });

  // Dragon Wok
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: dragonWok.id,
        name: "Spring Rolls",
        description: "Crispy rolls stuffed with mixed vegetables and glass noodles",
        price: 179,
        category: "Starters",
        imageUrl: "/images/food/chinese/roll.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: dragonWok.id,
        name: "Chicken Dimsums",
        description: "Steamed dumplings filled with minced chicken and ginger",
        price: 249,
        category: "Starters",
        imageUrl: "/images/food/chinese/dimsum.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: dragonWok.id,
        name: "Kung Pao Chicken",
        description: "Spicy stir-fried chicken with peanuts, dried chillies, and vegetables",
        price: 329,
        category: "Mains",
        imageUrl: "/images/food/chinese/kung.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: dragonWok.id,
        name: "Vegetable Hakka Noodles",
        description: "Stir-fried noodles with crispy vegetables in soy sauce",
        price: 229,
        category: "Mains",
        imageUrl: "/images/food/chinese/hakka.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: dragonWok.id,
        name: "Fried Rice",
        description: "Wok-tossed rice with egg, vegetables, and soy sauce",
        price: 199,
        category: "Mains",
        imageUrl: "/images/food/chinese/rice.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: dragonWok.id,
        name: "Mango Pudding",
        description: "Silky smooth mango pudding with fresh fruit",
        price: 149,
        category: "Desserts",
        imageUrl: "/images/food/chinese/mango.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: dragonWok.id,
        name: "Green Tea",
        description: "Premium Jasmine green tea served hot",
        price: 79,
        category: "Beverages",
        imageUrl: "/images/food/chinese/green tea.jpg",
        isVeg: true,
        available: true,
      },
    ],
  });

  // Burger Barn
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: burgerBarn.id,
        name: "Loaded Cheese Fries",
        description: "Crispy fries topped with melted cheddar and jalapeños",
        price: 169,
        category: "Starters",
        imageUrl: "/images/food/fast food/cheese fries.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: burgerBarn.id,
        name: "Classic Beef Burger",
        description: "Juicy beef patty with lettuce, tomato, pickles, and secret sauce",
        price: 349,
        category: "Burgers",
        imageUrl: "/images/food/fast food/beef burger.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: burgerBarn.id,
        name: "Crispy Chicken Burger",
        description: "Double fried chicken breast with coleslaw and sriracha mayo",
        price: 299,
        category: "Burgers",
        imageUrl: "/images/food/fast food/chicken burger.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: burgerBarn.id,
        name: "Veggie Deluxe Burger",
        description: "Black bean patty with avocado, lettuce, and chipotle sauce",
        price: 249,
        category: "Burgers",
        imageUrl: "/images/food/fast food/deluxe burger.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: burgerBarn.id,
        name: "BBQ Bacon Double",
        description: "Double beef patties with crispy bacon, BBQ sauce, cheddar",
        price: 449,
        category: "Burgers",
        imageUrl: "/images/food/fast food/bacon double.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: burgerBarn.id,
        name: "Chocolate Shake",
        description: "Thick creamy milkshake with Belgian chocolate",
        price: 179,
        category: "Beverages",
        imageUrl: "/images/food/fast food/Chocolate shake.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: burgerBarn.id,
        name: "Oreo Blizzard",
        description: "Vanilla soft serve blended with Oreo cookies",
        price: 149,
        category: "Desserts",
        imageUrl: "/images/food/fast food/oreo.jpg",
        isVeg: true,
        available: true,
      },
    ],
  });

  // Green Bowl
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: greenBowl.id,
        name: "Acai Power Bowl",
        description: "Acai puree topped with granola, banana, berries, and honey",
        price: 349,
        category: "Bowls",
        imageUrl: "/images/food/healthy/acai.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: greenBowl.id,
        name: "Grilled Salmon Bowl",
        description: "Atlantic salmon with quinoa, roasted veggies, and lemon tahini",
        price: 549,
        category: "Bowls",
        imageUrl: "/images/food/healthy/salmon bowl.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: greenBowl.id,
        name: "Kale Caesar Wrap",
        description: "Kale, chickpeas, avocado, parmesan in a whole-wheat wrap",
        price: 279,
        category: "Wraps",
        imageUrl: "/images/food/healthy/kale.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: greenBowl.id,
        name: "Green Detox Smoothie",
        description: "Spinach, cucumber, apple, ginger, lemon freshly blended",
        price: 199,
        category: "Beverages",
        imageUrl: "/images/food/healthy/green.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: greenBowl.id,
        name: "Protein Oat Bowl",
        description: "Overnight oats with protein powder, chia seeds, and mixed nuts",
        price: 249,
        category: "Bowls",
        imageUrl: "/images/food/healthy/protein.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: greenBowl.id,
        name: "Avocado Toast",
        description: "Sourdough toast with smashed avocado, feta, and microgreens",
        price: 219,
        category: "Starters",
        imageUrl: "/images/food/healthy/toast.jpg",
        isVeg: true,
        available: true,
      },
    ],
  });

  // Sushi Sensei
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: sushiSensei.id,
        name: "Edamame",
        description: "Steamed salted soybean pods",
        price: 149,
        imageUrl: "/images/food/japanese/Edamame.jpg",
        category: "Starters",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: sushiSensei.id,
        name: "Salmon Nigiri (6 pcs)",
        description: "Fresh Atlantic salmon over seasoned sushi rice",
        price: 499,
        imageUrl: "/images/food/japanese/Salmon Nigiri.jpg",
        category: "Nigiri",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: sushiSensei.id,
        name: "Dragon Roll",
        description: "Shrimp tempura, avocado, cucumber topped with tuna slices",
        price: 649,
        imageUrl: "/images/food/japanese/Dragon roll.jpg",
        category: "Rolls",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: sushiSensei.id,
        name: "Vegetable Tempura Roll",
        description: "Crispy tempura veggies with avocado and sesame seeds",
        price: 449,
        imageUrl: "/images/food/japanese/Vegetable tempura roll.jpg",
        category: "Rolls",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: sushiSensei.id,
        name: "Miso Ramen",
        description: "Rich miso broth with ramen noodles, corn, bamboo, and nori",
        price: 399,
        imageUrl: "/images/food/japanese/Miso Ramen.jpg",
        category: "Mains",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: sushiSensei.id,
        name: "Matcha Cheesecake",
        description: "Creamy cheesecake with premium matcha and graham crust",
        price: 249,
        imageUrl: "/images/food/japanese/Matcha Cheesecake.jpg",
        category: "Desserts",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: sushiSensei.id,
        name: "Sake (120ml)",
        description: "Premium Japanese rice wine served warm",
        price: 299,
        imageUrl: "/images/food/japanese/Sake.jpg",
        category: "Beverages",
        isVeg: true,
        available: true,
      },
    ],
  });

  // Thai Fusion
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: thaiFusion.id,
        name: "Tom Yum Soup",
        description: "Spicy tangy soup with lemongrass, mushrooms, and galangal",
        price: 229,
        category: "Soups",
        imageUrl: "/images/food/thai/tomyum.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: thaiFusion.id,
        name: "Pad Thai",
        description: "Stir-fried rice noodles with tofu, bean sprouts, peanuts",
        price: 299,
        category: "Mains",
        imageUrl: "/images/food/thai/pad .jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: thaiFusion.id,
        name: "Green Curry Chicken",
        description: "Coconut milk curry with fresh Thai basil and kaffir lime",
        price: 349,
        category: "Mains",
        imageUrl: "/images/food/thai/green.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: thaiFusion.id,
        name: "Mango Sticky Rice",
        description: "Glutinous rice with sweet coconut cream and ripe mango",
        price: 199,
        category: "Desserts",
        imageUrl: "/images/food/thai/rice.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: thaiFusion.id,
        name: "Thai Iced Tea",
        description: "Sweet and creamy orange-hued Thai tea over ice",
        price: 129,
        category: "Beverages",
        imageUrl: "/images/food/thai/tea.jpg",
        isVeg: true,
        available: true,
      },
    ],
  });

  // Mexican Fiesta
  await prisma.menuItem.createMany({
    data: [
      {
        restaurantId: mexicanFiesta.id,
        name: "Loaded Nachos",
        description: "Tortilla chips with guacamole, salsa, sour cream, jalapeños",
        price: 249,
        category: "Starters",
        imageUrl: "/images/food/maxican/nachos.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: mexicanFiesta.id,
        name: "Chicken Burrito",
        description: "Grilled chicken, rice, black beans, cheese, pico de gallo in a flour tortilla",
        price: 349,
        category: "Burritos",
        imageUrl: "/images/food/maxican/burrito.jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: mexicanFiesta.id,
        name: "Veggie Tacos (3 pcs)",
        description: "Corn tortillas with roasted peppers, black beans, avocado crema",
        price: 279,
        category: "Tacos",
        imageUrl: "/images/food/maxican/tacos.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: mexicanFiesta.id,
        name: "Carne Asada Tacos (3 pcs)",
        description: "Grilled beef with cilantro, onion, lime, and salsa verde",
        price: 349,
        category: "Tacos",
        imageUrl: "/images/food/maxican/carne .jpg",
        isVeg: false,
        available: true,
      },
      {
        restaurantId: mexicanFiesta.id,
        name: "Churros with Chocolate",
        description: "Cinnamon sugar fried dough with warm Belgian chocolate dip",
        price: 179,
        category: "Desserts",
        imageUrl: "/images/food/maxican/churros.jpg",
        isVeg: true,
        available: true,
      },
      {
        restaurantId: mexicanFiesta.id,
        name: "Horchata",
        description: "Chilled rice milk drink with cinnamon and vanilla",
        price: 99,
        category: "Beverages",
        imageUrl: "/images/food/maxican/horchata.jpg",
        isVeg: true,
        available: true,
      },
    ],
  });

  console.log("✅ Database seeded successfully!");
  console.log(`   📍 ${8} restaurants created`);
  console.log(`   🍽️  Menu items created for all restaurants`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
