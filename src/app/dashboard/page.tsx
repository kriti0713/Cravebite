import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { ShoppingBag, Star, Clock, ArrowRight, TrendingUp, Compass, Clock3 } from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any).id;

  // Fetch recent orders
  const recentOrders = await prisma.order.findMany({
    where: { userId },
    take: 3,
    orderBy: { createdAt: "desc" },
    include: {
      restaurant: {
        select: { name: true, cuisine: true },
      },
      orderItems: {
        include: { menuItem: { select: { name: true } } },
      },
    },
  });

  // Calculate quick stats
  const totalOrdersCount = await prisma.order.count({ where: { userId } });
  const pendingOrdersCount = await prisma.order.count({
    where: {
      userId,
      status: { in: ["PENDING", "PREPARING", "OUT_FOR_DELIVERY"] },
    },
  });
  const totalSpendAgg = await prisma.order.aggregate({
    where: { userId, paymentStatus: "SUCCESS" },
    _sum: { totalAmount: true },
  });
  const totalSpend = totalSpendAgg._sum.totalAmount || 0;

  return (
    <div className="dashboard-overview animate-fade-in">
      {/* Welcome banner */}
      <div className="welcome-banner glass-panel card-gradient">
        <div className="welcome-text">
          <h1>Hello, {session?.user?.name || "Foodie"}!</h1>
          <p>Hungry? We have 1000s of hot dishes waiting for you.</p>
        </div>
        <Link href="/restaurants" className="btn btn-primary">
          Browse Restaurants <ArrowRight size={16} />
        </Link>
      </div>

      {/* Quick Stats Grid */}
      <div className="quick-stats-row">
        <div className="stat-card glass-panel">
          <div className="stat-icon-circle">
            <ShoppingBag size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-card-value">{totalOrdersCount}</span>
            <span className="stat-card-label">Total Orders</span>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon-circle">
            <Clock3 size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-card-value">{pendingOrdersCount}</span>
            <span className="stat-card-label">Active Orders</span>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon-circle">
            <TrendingUp size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-card-value">₹{Math.round(totalSpend)}</span>
            <span className="stat-card-label">Total Spent</span>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="recent-orders-section">
        <div className="flex justify-between items-center mb-md">
          <h2 className="section-title">Recent Activity</h2>
          {recentOrders.length > 0 && (
            <Link href="/dashboard/orders" className="btn btn-ghost btn-sm">
              See All Orders
            </Link>
          )}
        </div>

        {recentOrders.length === 0 ? (
          <div className="empty-activity glass-panel text-center">
            <span className="activity-icon">🍽️</span>
            <h3>No Orders Placed Yet</h3>
            <p>Ready to try something delicious? Browse nearby restaurants now.</p>
            <Link href="/restaurants" className="btn btn-outline mt-md">
              <Compass size={16} /> Find Food
            </Link>
          </div>
        ) : (
          <div className="orders-list-container">
            {recentOrders.map((order) => (
              <div key={order.id} className="order-group-card">
                <div className="order-group-header">
                  <div className="order-meta-info">
                    <div className="meta-item">
                      <span className="meta-label">Order placed</span>
                      <span className="meta-value">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Total Amount</span>
                      <span className="meta-value">₹{order.totalAmount}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Status</span>
                      <span className={`badge ${
                        order.status === "DELIVERED"
                          ? "badge-success"
                          : order.status === "CANCELLED"
                          ? "badge-error"
                          : "badge-primary animate-pulse-glow"
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/dashboard/orders"
                    className="btn btn-secondary btn-sm"
                  >
                    View Details
                  </Link>
                </div>

                <div className="order-group-body">
                  <h4 className="restaurant-indicator-name">
                    {order.restaurant.name}
                  </h4>
                  <p className="items-summary-text">
                    {order.orderItems
                      .map((i) => `${i.menuItem.name} (x${i.quantity})`)
                      .join(", ")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
