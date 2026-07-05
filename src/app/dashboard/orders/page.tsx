import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import OrdersList from "@/components/OrdersList";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order History | CraveBite",
  description: "View all your past and active food delivery orders and track progress.",
};

export default async function CustomerOrdersPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any).id;

  // Query all orders placed by the customer
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      restaurant: {
        select: {
          name: true,
          cuisine: true,
          deliveryTime: true,
        },
      },
      orderItems: {
        include: {
          menuItem: {
            select: {
              name: true,
              isVeg: true,
            },
          },
        },
      },
    },
  });

  // Convert Date objects to strings to prevent serialization errors between Server and Client Components
  const serializedOrders = orders.map((order) => ({
    ...order,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  }));

  return <OrdersList orders={serializedOrders} />;
}
