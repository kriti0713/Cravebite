import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CheckoutClient from "@/components/CheckoutClient";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout | CraveBite",
  description: "Complete your order with secure payment options.",
};

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const userId = (session.user as any).id;

  // Retrieve user to fetch their defaultAddress
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { defaultAddress: true },
  });

  return (
    <div className="checkout-page-wrapper">
      <Navbar />

      <main className="checkout-main container section">
        <header className="checkout-header">
          <h1 className="section-heading">Secure Checkout</h1>
          <p className="section-subheading">
            Review your cart details and finalize your food delivery address
          </p>
        </header>

        <CheckoutClient initialAddress={user?.defaultAddress || ""} />
      </main>

      <Footer />
    </div>
  );
}
