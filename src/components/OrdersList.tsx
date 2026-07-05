'use client';

import { useState } from 'react';
import { Star, Clock, MapPin, Eye, ChevronDown, CheckCircle2, PackageOpen, Bike, Check } from 'lucide-react';

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: {
    name: string;
    isVeg: boolean;
  };
}

interface Order {
  id: string;
  totalAmount: number;
  status: string; // PENDING | PREPARING | OUT_FOR_DELIVERY | DELIVERED | CANCELLED
  deliveryAddress: string;
  paymentStatus: string;
  createdAt: string;
  restaurant: {
    name: string;
    cuisine: string;
    deliveryTime: number;
  };
  orderItems: OrderItem[];
}

interface OrdersListProps {
  orders: Order[];
}

export default function OrdersList({ orders }: OrdersListProps) {
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(
    orders.length > 0 ? orders[0].id : null
  );

  const toggleOrderExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'DELIVERED': return 'badge-success';
      case 'CANCELLED': return 'badge-error';
      case 'PENDING': return 'badge-warning';
      case 'PREPARING':
      case 'OUT_FOR_DELIVERY': return 'badge-primary animate-pulse-glow';
      default: return 'badge-info';
    }
  };

  // Helper to map order status to step index (0 to 3) for progress bar
  const getStepIndex = (status: string) => {
    switch (status) {
      case 'PENDING': return 0;
      case 'PREPARING': return 1;
      case 'OUT_FOR_DELIVERY': return 2;
      case 'DELIVERED': return 3;
      default: return -1;
    }
  };

  return (
    <div className="orders-list-container animate-fade-in">
      <h2 className="section-title mb-lg">Order History</h2>

      {orders.length === 0 ? (
        <div className="empty-orders-view glass-panel">
          <div className="empty-icon">🍕</div>
          <h3>No Orders Found</h3>
          <p>You haven&apos;t placed any orders yet. Try browsing our restaurants list!</p>
        </div>
      ) : (
        <div className="orders-list-inner">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const stepIndex = getStepIndex(order.status);
            const isActive = stepIndex >= 0 && stepIndex < 3; // active tracking if not delivered/cancelled

            return (
              <div key={order.id} className="order-group-card">
                {/* Header Clickable Row */}
                <div
                  className="order-group-header interactive"
                  onClick={() => toggleOrderExpand(order.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="order-meta-info">
                    <div className="meta-item">
                      <span className="meta-label">Restaurant</span>
                      <span className="meta-value">{order.restaurant.name}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Placed On</span>
                      <span className="meta-value">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Total Amount</span>
                      <span className="meta-value">₹{order.totalAmount}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Status</span>
                      <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <button className="expand-chevron" aria-label="Toggle details">
                    <ChevronDown
                      size={20}
                      style={{
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)',
                        transition: 'transform var(--transition-base)',
                        color: 'var(--text-secondary)'
                      }}
                    />
                  </button>
                </div>

                {/* Collapsible Details Body */}
                {isExpanded && (
                  <div className="order-group-body animate-scale-in">
                    {/* Live Tracking Progress Bar */}
                    {isActive && (
                      <div className="live-tracking-panel">
                        <h4 className="live-tracking-title">
                          <Clock size={16} className="animate-spin" /> Live Order Tracking
                        </h4>
                        
                        <div className="tracking-steps-container">
                          {/* Background connector line */}
                          <div className="tracking-line">
                            <div
                              className="tracking-line-fill"
                              style={{ width: `${(stepIndex / 3) * 100}%` }}
                            />
                          </div>

                          {/* Steps */}
                          {[
                            { label: 'Order Placed', icon: CheckCircle2, step: 0 },
                            { label: 'Preparing', icon: PackageOpen, step: 1 },
                            { label: 'On The Way', icon: Bike, step: 2 },
                            { label: 'Delivered', icon: Check, step: 3 },
                          ].map((item) => {
                            const StepIcon = item.icon;
                            const isCompleted = stepIndex > item.step;
                            const isCurrent = stepIndex === item.step;

                            return (
                              <div
                                key={item.label}
                                className={`tracking-step ${
                                  isCompleted ? 'completed' : isCurrent ? 'active' : ''
                                }`}
                              >
                                <div className="step-node">
                                  {isCompleted ? <Check size={16} /> : <StepIcon size={16} />}
                                </div>
                                <span className="step-label">{item.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Order items details */}
                    <div className="order-items-detail-list mt-lg">
                      <h4 className="meta-label mb-md">Items Ordered</h4>
                      {order.orderItems.map((item) => (
                        <div key={item.id} className="detail-item-row">
                          <div>
                            <span className={`veg-indicator ${item.menuItem.isVeg ? 'veg' : 'non-veg'}`}></span>
                            <span className="detail-item-name">{item.menuItem.name}</span>
                            <span className="detail-item-qty">x {item.quantity}</span>
                          </div>
                          <span className="detail-item-price">₹{item.price * item.quantity}</span>
                        </div>
                      ))}
                    </div>

                    {/* Address details */}
                    <div className="order-address-box">
                      <MapPin size={16} className="address-icon" />
                      <div>
                        <div className="meta-label">Delivering To:</div>
                        <div>{order.deliveryAddress}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <style jsx>{`
        .empty-orders-view {
          text-align: center;
          padding: 4rem 2rem;
        }

        .empty-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .orders-list-inner {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .mb-lg {
          margin-bottom: 1.5rem;
        }

        .mb-md {
          margin-bottom: 0.75rem;
        }

        .mt-lg {
          margin-top: 1.5rem;
        }

        .expand-chevron {
          background: none;
          border: none;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
    </div>
  );
}
