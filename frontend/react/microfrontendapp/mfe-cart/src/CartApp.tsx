import React from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CartAppProps {
  items?: CartItem[];
  onUpdateQuantity?: (id: string, delta: number) => void;
  onCheckout?: () => void;
}

export const CartApp: React.FC<CartAppProps> = ({ items = [], onUpdateQuantity, onCheckout }) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const grandTotal = subtotal + tax;

  if (items.length === 0) {
    return (
      <div
        style={{
          padding: '60px',
          textAlign: 'center',
          background: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
        }}
      >
        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🛒</div>
        <h3 style={{ color: '#475569', margin: '0 0 8px 0' }}>Your Shopping Cart is Empty</h3>
        <p style={{ color: '#94a3b8', margin: 0 }}>Add products from the catalog to see them here.</p>
      </div>
    );
  }

  return (
    <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '20px', color: '#0f172a' }}>Shopping Cart</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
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
              <span style={{ color: '#059669', fontWeight: 500, fontSize: '0.9rem' }}>
                ${item.price.toFixed(2)} each
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
                <button
                  onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, -1)}
                  style={{ padding: '6px 12px', border: 'none', background: '#e2e8f0', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  -
                </button>
                <span style={{ padding: '0 12px', fontWeight: 'bold' }}>{item.quantity}</span>
                <button
                  onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, 1)}
                  style={{ padding: '6px 12px', border: 'none', background: '#e2e8f0', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  +
                </button>
              </div>

              <span style={{ fontWeight: 'bold', width: '80px', textAlign: 'right' }}>
                ${(item.price * item.quantity).toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: '16px', maxWidth: '300px', marginLeft: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: '#64748b' }}>
          <span>Subtotal:</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: '#64748b' }}>
          <span>Tax (8%):</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontWeight: 'bold', fontSize: '1.2rem', color: '#0f172a' }}>
          <span>Total:</span>
          <span>${grandTotal.toFixed(2)}</span>
        </div>

        <button
          onClick={onCheckout}
          style={{
            width: '100%',
            padding: '12px',
            background: '#059669',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default CartApp;
