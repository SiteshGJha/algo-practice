import React, { useState, Suspense } from 'react';

const RemoteAuth = React.lazy(() => import('mfe_auth/AuthApp'));
const RemoteProducts = React.lazy(() => import('mfe_products/ProductsApp'));
const RemoteCompare = React.lazy(() => import('mfe_products/CompareApp'));
const RemoteCart = React.lazy(() => import('mfe_cart/CartApp'));

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  specs: Record<string, string>;
}

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'compare' | 'cart' | 'auth'>('products');
  const [user, setUser] = useState<{ email: string; name: string } | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [comparedProducts, setComparedProducts] = useState<Product[]>([]);

  const handleAddToCart = (product: Product) => {
    setCartItems((prev: CartItem[]) => {
      const existing = prev.find((item: CartItem) => item.id === product.id);
      if (existing) {
        return prev.map((item: CartItem) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const handleToggleCompare = (product: Product) => {
    setComparedProducts((prev: Product[]) => {
      const exists = prev.some((p: Product) => p.id === product.id);
      if (exists) {
        return prev.filter((p: Product) => p.id !== product.id);
      }
      if (prev.length >= 4) {
        alert('You can compare a maximum of 4 products at a time.');
        return prev;
      }
      return [...prev, product];
    });
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prev: CartItem[]) =>
      prev
        .map((item: CartItem) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const totalCartCount = cartItems.reduce((acc: number, item: CartItem) => acc + item.quantity, 0);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Container Navbar */}
      <header
        style={{
          backgroundColor: '#1e293b',
          color: '#ffffff',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>🛒 MicroStore Shell</h1>
          <span style={{ fontSize: '0.8rem', background: '#3b82f6', padding: '2px 8px', borderRadius: '4px' }}>
            Webpack Module Federation Host
          </span>
        </div>

        <nav style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button
            onClick={() => setActiveTab('products')}
            style={{
              background: activeTab === 'products' ? '#3b82f6' : 'transparent',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Products
          </button>
          <button
            onClick={() => setActiveTab('compare')}
            style={{
              background: activeTab === 'compare' ? '#3b82f6' : 'transparent',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Compare ({comparedProducts.length})
          </button>
          <button
            onClick={() => setActiveTab('cart')}
            style={{
              background: activeTab === 'cart' ? '#3b82f6' : 'transparent',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Cart <span style={{ background: '#ef4444', padding: '2px 6px', borderRadius: '50%', fontSize: '0.75rem' }}>{totalCartCount}</span>
          </button>

          {user ? (
            <div style={{ fontSize: '0.9rem', background: '#334155', padding: '6px 12px', borderRadius: '6px' }}>
              👤 {user.name}
            </div>
          ) : (
            <button
              onClick={() => setActiveTab('auth')}
              style={{
                background: activeTab === 'auth' ? '#3b82f6' : '#475569',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              Login / Register
            </button>
          )}
        </nav>
      </header>

      {/* Main Content Area rendering Microfrontends */}
      <main style={{ flex: 1, padding: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <Suspense fallback={<div style={{ padding: '40px', textAlign: 'center' }}>Loading Microfrontend...</div>}>
          {activeTab === 'products' && (
            <RemoteProducts
              onAddToCart={handleAddToCart}
              onToggleCompare={handleToggleCompare}
              selectedCompareIds={comparedProducts.map((p: Product) => p.id)}
            />
          )}

          {activeTab === 'compare' && (
            <RemoteCompare
              comparedProducts={comparedProducts}
              onRemove={(id: string) => setComparedProducts((prev: Product[]) => prev.filter((p: Product) => p.id !== id))}
            />
          )}

          {activeTab === 'cart' && (
            <RemoteCart
              items={cartItems}
              onUpdateQuantity={handleUpdateQuantity}
              onCheckout={() => alert('Order Placed Successfully!')}
            />
          )}

          {activeTab === 'auth' && (
            <RemoteAuth
              onLoginSuccess={(u: { email: string; name: string }) => {
                setUser(u);
                setActiveTab('products');
              }}
            />
          )}
        </Suspense>
      </main>
    </div>
  );
};

export default App;
