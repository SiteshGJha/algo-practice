import React, { useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CartAppProps {
  globalProps?: {
    onGlobalStateChange?: (callback: (state: any, prev: any) => void, fireImmediately?: boolean) => void;
    setGlobalState?: (state: any) => boolean;
    [key: string]: any;
  };
}

export const CartApp: React.FC<CartAppProps> = ({ globalProps }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [orderStatus, setOrderStatus] = useState<string | null>(null);

  useEffect(() => {
    if (globalProps?.onGlobalStateChange) {
      globalProps.onGlobalStateChange((state: any) => {
        if (state.cartItems) setItems(state.cartItems);
        if (state.user !== undefined) setUser(state.user);
      }, true);
    }
  }, [globalProps]);

  const updateQuantity = (id: string, delta: number) => {
    const updated = items
      .map((item) => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      })
      .filter(Boolean) as CartItem[];

    setItems(updated);

    if (globalProps?.setGlobalState) {
      globalProps.setGlobalState({
        cartItems: updated,
        lastAction: `[subapp-cart] Updated quantity for item ${id} (total items: ${updated.reduce((a, b) => a + b.quantity, 0)})`,
      });
    }
  };

  const handleCheckout = () => {
    if (!user) {
      alert('Please log in via the Auth module before checking out.');
      return;
    }

    setOrderStatus('Processing your order...');

    setTimeout(() => {
      setOrderStatus(`Order placed successfully! Confirmation sent to ${user.email}`);
      setItems([]);

      if (globalProps?.setGlobalState) {
        globalProps.setGlobalState({
          cartItems: [],
          lastAction: `[subapp-cart] Order successfully placed by ${user.name}`,
        });
      }
    }, 800);
  };

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const grandTotal = subtotal + tax;

  return (
    <div style={{ padding: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', margin: '0 0 4px 0', color: '#0f172a' }}>🛒 Shopping Cart</h2>
          <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
            Managed by <strong>subapp-cart</strong> (Port 4002 via Qiankun UMD)
          </span>
        </div>
        {user && (
          <span style={{ background: '#f1f5f9', padding: '6px 12px', borderRadius: '6px', fontSize: '0.875rem', color: '#334155' }}>
            Checking out as: <strong>{user.name}</strong>
          </span>
        )}
      </div>

      {orderStatus && (
        <div
          style={{
            background: '#ecfdf5',
            color: '#065f46',
            border: '1px solid #a7f3d0',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontWeight: 500,
          }}
        >
          ✅ {orderStatus}
        </div>
      )}

      {items.length === 0 ? (
        <div
          style={{
            padding: '60px',
            textAlign: 'center',
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🛍️</div>
          <h3 style={{ color: '#475569', margin: '0 0 8px 0' }}>Your Shopping Cart is Empty</h3>
          <p style={{ color: '#94a3b8', margin: 0 }}>
            Browse the <strong>Products</strong> catalog and add items to your cart.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          {/* Cart Item List */}
          <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#1e293b' }}>Items in Cart ({items.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px',
                    border: '1px solid #f1f5f9',
                    borderRadius: '8px',
                    background: '#f8fafc',
                  }}
                >
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: '#1e293b' }}>{item.name}</h4>
                    <span style={{ color: '#059669', fontWeight: 600, fontSize: '0.9rem' }}>
                      ${item.price.toFixed(2)} each
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        style={{ padding: '6px 12px', border: 'none', background: '#e2e8f0', cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        -
                      </button>
                      <span style={{ padding: '0 12px', fontWeight: 'bold' }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        style={{ padding: '6px 12px', border: 'none', background: '#e2e8f0', cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        +
                      </button>
                    </div>

                    <span style={{ fontWeight: 'bold', width: '80px', textAlign: 'right', color: '#0f172a' }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', height: 'fit-content' }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#1e293b' }}>Order Summary</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
              <span>Subtotal:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
              <span>Estimated Tax (8%):</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#64748b' }}>
              <span>Shipping:</span>
              <span style={{ color: '#059669', fontWeight: 600 }}>FREE</span>
            </div>

            <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.25rem', color: '#0f172a' }}>
                <span>Total:</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              style={{
                width: '100%',
                padding: '14px',
                background: '#059669',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(5,150,105,0.2)',
              }}
            >
              {user ? 'Complete Purchase' : 'Login to Checkout'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartApp;
