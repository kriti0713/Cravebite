'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { ShoppingBag, MapPin, CreditCard, ChevronRight, X, Sparkles, ShieldCheck, Loader2 } from 'lucide-react';

interface CheckoutClientProps {
  initialAddress: string;
}

export default function CheckoutClient({ initialAddress }: CheckoutClientProps) {
  const { cartItems, subtotal, totalItems, restaurantId, clearCart } = useCart();
  const router = useRouter();

  const [address, setAddress] = useState(initialAddress || '');
  const [addressError, setAddressError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Sandbox Simulator Modal State
  const [showSandbox, setShowSandbox] = useState(false);
  const [sandboxData, setSandboxData] = useState<{
    orderId: string;
    razorpayOrderId: string;
    amount: number;
  } | null>(null);

  const deliveryFee = totalItems > 0 ? 40 : 0;
  const taxes = Math.round(subtotal * 0.05 * 100) / 100; // 5% GST
  const grandTotal = subtotal + deliveryFee + taxes;

  const validateAddress = () => {
    if (!address.trim()) {
      setAddressError('Delivery address is required to place an order.');
      return false;
    }
    setAddressError('');
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateAddress()) return;
    setLoading(true);

    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          restaurantId,
          deliveryAddress: address,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Failed to place order.');
        setLoading(false);
        return;
      }

      if (data.isMock) {
        // Open Sandbox Simulator modal
        setSandboxData({
          orderId: data.orderId,
          razorpayOrderId: data.razorpayOrderId,
          amount: data.amount,
        });
        setShowSandbox(true);
        setLoading(false);
      } else {
        // Launch Native Razorpay Checkout Overlay
        const options = {
          key: data.keyId,
          amount: data.amount * 100, // paise
          currency: 'INR',
          name: 'CraveBite',
          description: 'Food Order Payment',
          order_id: data.razorpayOrderId,
          handler: async function (response: any) {
            setLoading(true);
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: data.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            setLoading(false);

            if (verifyData.success) {
              clearCart();
              router.push('/dashboard/orders');
            } else {
              alert(verifyData.error || 'Payment verification failed.');
            }
          },
          prefill: {
            name: '',
            email: '',
          },
          theme: {
            color: '#ff6b2b',
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        setLoading(false);
      }
    } catch (err: any) {
      console.error(err);
      alert('An error occurred during payment processing.');
      setLoading(false);
    }
  };

  const handleSimulateSuccess = async () => {
    if (!sandboxData) return;
    setLoading(true);
    setShowSandbox(false);

    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: sandboxData.orderId,
          razorpayOrderId: sandboxData.razorpayOrderId,
          razorpayPaymentId: `pay_mock_${Math.random().toString(36).substring(2, 10)}`,
          razorpaySignature: 'mock_signature',
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (data.success) {
        clearCart();
        router.push('/dashboard/orders');
      } else {
        alert(data.error || 'Verification failed.');
      }
    } catch (err) {
      console.error(err);
      alert('Verification request failed.');
      setLoading(false);
    }
  };

  // Load Razorpay SDK on mount
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart-view glass-panel animate-scale-in">
        <div className="empty-cart-icon">🛒</div>
        <h2>Your Cart is Empty</h2>
        <p>Browse our catalog to select delicious food and satisfy your cravings!</p>
        <button className="btn btn-primary mt-lg" onClick={() => router.push('/restaurants')}>
          Browse Restaurants
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-grid">
      {/* Checkout details */}
      <div className="checkout-main animate-fade-in-left">
        {/* Address card */}
        <div className="checkout-card glass-panel mb-lg">
          <h2 className="card-heading">
            <MapPin size={20} className="heading-icon" /> Delivery Address
          </h2>
          <div className="input-wrapper">
            <textarea
              id="delivery-address-textarea"
              className={`input-field address-textarea ${addressError ? 'error' : ''}`}
              rows={3}
              placeholder="Enter your detailed home or office address..."
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (e.target.value.trim()) setAddressError('');
              }}
              aria-label="Delivery address"
            />
            {addressError && <span className="input-error">{addressError}</span>}
          </div>
        </div>

        {/* Order review */}
        <div className="checkout-card glass-panel">
          <h2 className="card-heading">
            <ShoppingBag size={20} className="heading-icon" /> Review Order
          </h2>
          <div className="order-items-list">
            {cartItems.map((item) => (
              <div key={item.id} className="order-item-row">
                <div className="order-item-left">
                  <span className={`veg-indicator ${item.isVeg ? 'veg' : 'non-veg'}`}></span>
                  <span className="order-item-name">{item.name}</span>
                  <span className="order-item-qty">x {item.quantity}</span>
                </div>
                <span className="order-item-price">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bill summary */}
      <aside className="checkout-sidebar glass-panel animate-fade-in">
        <h2 className="card-heading">Summary</h2>
        <div className="bill-details">
          <div className="bill-row">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="bill-row">
            <span>Delivery Fee</span>
            <span>₹{deliveryFee}</span>
          </div>
          <div className="bill-row">
            <span>GST & Taxes (5%)</span>
            <span>₹{taxes}</span>
          </div>
          <div className="divider" />
          <div className="bill-row total-row">
            <span>Grand Total</span>
            <span>₹{grandTotal}</span>
          </div>
        </div>

        <button
          id="checkout-submit"
          className="btn btn-primary btn-lg checkout-btn"
          onClick={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? (
            <><Loader2 size={18} className="animate-spin" /> Placing Order...</>
          ) : (
            <>Place Order & Pay <ChevronRight size={18} /></>
          )}
        </button>

        <div className="security-tag">
          <ShieldCheck size={14} className="shield-icon" />
          <span>Secure checkout processed via Razorpay SSL Encryption</span>
        </div>
      </aside>

      {/* SANDBOX SIMULATOR MODAL */}
      {showSandbox && (
        <div className="modal-backdrop">
          <div className="sandbox-modal glass-panel animate-bounce-in">
            <div className="sandbox-badge">
              <Sparkles size={16} /> Development Sandbox Simulator
            </div>
            
            <h2 className="sandbox-title">Simulate Razorpay Gateway</h2>
            
            <div className="sandbox-details">
              <div className="sandbox-detail-row">
                <span>Amount Due:</span>
                <span className="sandbox-amount">₹{sandboxData?.amount}</span>
              </div>
              <div className="sandbox-detail-row">
                <span>Simulator Order ID:</span>
                <span className="sandbox-order-id">{sandboxData?.razorpayOrderId}</span>
              </div>
            </div>

            <p className="sandbox-desc">
              No Razorpay keys are configured in your `.env`. You can mock a successful payment sequence using our keyless local test bypass.
            </p>

            <div className="sandbox-actions">
              <button
                className="btn btn-success btn-lg simulate-success-btn"
                onClick={handleSimulateSuccess}
                disabled={loading}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : 'Simulate Success ✔'}
              </button>
              <button
                className="btn btn-secondary cancel-btn"
                onClick={() => {
                  setShowSandbox(false);
                  setLoading(false);
                }}
                disabled={loading}
              >
                Cancel Transaction
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .checkout-grid {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 2rem;
          align-items: start;
        }

        @media (max-width: 768px) {
          .checkout-grid {
            grid-template-columns: 1fr;
          }
        }

        .empty-cart-view {
          text-align: center;
          padding: 5rem 2rem;
          max-width: 480px;
          margin: 0 auto;
        }

        .empty-cart-icon {
          font-size: 4rem;
          margin-bottom: 1.5rem;
        }

        .checkout-card {
          padding: 1.75rem;
        }

        .mb-lg {
          margin-bottom: 1.5rem;
        }

        .card-heading {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 1.25rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .heading-icon {
          color: var(--color-primary);
        }

        .address-textarea {
          resize: vertical;
          min-height: 80px;
          font-size: 0.95rem;
        }

        .order-items-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .order-item-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.95rem;
        }

        .order-item-left {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .order-item-name {
          color: var(--text-primary);
          font-weight: 500;
        }

        .order-item-qty {
          color: var(--text-muted);
          font-size: 0.85rem;
          background: var(--bg-elevated);
          padding: 0.1rem 0.4rem;
          border-radius: var(--radius-sm);
        }

        .order-item-price {
          color: var(--text-primary);
          font-weight: 600;
        }

        .checkout-sidebar {
          padding: 1.75rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .bill-details {
          display: flex;
          flex-direction: column;
          gap: 0.875rem;
        }

        .bill-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .total-row {
          font-family: var(--font-heading);
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .checkout-btn {
          width: 100%;
        }

        .security-tag {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .shield-icon {
          color: var(--color-success);
        }

        /* MODAL CODES */
        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: var(--z-modal);
          padding: 1rem;
        }

        .sandbox-modal {
          width: 100%;
          max-width: 480px;
          padding: 2.5rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .sandbox-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          align-self: center;
          background: rgba(6, 214, 160, 0.12);
          border: 1px solid rgba(6, 214, 160, 0.2);
          color: #06d6a0;
          padding: 0.375rem 0.875rem;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .sandbox-title {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 800;
        }

        .sandbox-details {
          background: var(--bg-surface);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .sandbox-detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.9rem;
        }

        .sandbox-amount {
          color: var(--color-primary-light);
          font-weight: 700;
          font-size: 1.1rem;
        }

        .sandbox-order-id {
          font-family: monospace;
          color: var(--text-muted);
          font-size: 0.85rem;
        }

        .sandbox-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .sandbox-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .simulate-success-btn {
          width: 100%;
        }

        .cancel-btn {
          width: 100%;
        }
      `}</style>
    </div>
  );
}
