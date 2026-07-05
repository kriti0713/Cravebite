import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SessionProvider from "@/components/SessionProvider";

import { CartProvider } from "@/context/CartContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CraveBite — Cravings Delivered Fast",
    template: "%s | CraveBite",
  },
  description:
    "Order food from the best restaurants near you. Fast delivery, great prices, and mouth-watering choices — all in one place.",
  keywords: [
    "food delivery",
    "order food online",
    "restaurants near me",
    "CraveBite",
    "fast food delivery",
  ],
  authors: [{ name: "CraveBite" }],
  creator: "CraveBite",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "CraveBite — Cravings Delivered Fast",
    description:
      "Order food from the best restaurants near you. Fast delivery, great prices.",
    siteName: "CraveBite",
  },
  twitter: {
    card: "summary_large_image",
    title: "CraveBite — Cravings Delivered Fast",
    description:
      "Order food from the best restaurants near you. Fast delivery, great prices.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body>
        <SessionProvider session={session}>
          <CartProvider>
            {children}
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

