import React, { useState, useEffect } from 'react';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  specs: Record<string, string>;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Pro Laptop 15"',
    price: 1299.99,
    category: 'Electronics',
    image: '💻',
    rating: 4.8,
    specs: { RAM: '16 GB', Storage: '512 GB SSD', Battery: '12 Hours', Weight: '1.4 kg' },
  },
  {
    id: 'p2',
    name: 'Ultra Smartphone 5G',
    price: 899.99,
    category: 'Electronics',
    image: '📱',
    rating: 4.6,
    specs: { RAM: '8 GB', Storage: '256 GB', Battery: '24 Hours', Weight: '180 g' },
  },
  {
    id: 'p3',
    name: 'Wireless Noise Canceling Headphones',
    price: 249.99,
    category: 'Audio',
    image: '🎧',
    rating: 4.9,
    specs: { Driver: '40mm', Playtime: '30 Hours', Weight: '250 g', Bluetooth: 'v5.3' },
  },
  {
    id: 'p4',
    name: 'Smart Fitness Watch',
    price: 199.99,
    category: 'Wearables',
    image: '⌚',
    rating: 4.5,
    specs: { Display: 'OLED', Battery: '7 Days', Waterproof: '50m', Sensor: 'Heart Rate + SpO2' },
  },
];

export interface ProductsAppProps {
  globalProps?: {
    onGlobalStateChange?: (callback: (state: any, prev: any) => void, fireImmediately?: boolean) => void;
    setGlobalState?: (state: any) => boolean;
    [key: string]: any;
  };
}

export const ProductsApp: React.FC<ProductsAppProps> = ({ globalProps }) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [comparedIds, setComparedIds] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Subscribe to Qiankun global state if running in micro-frontend mode
  useEffect(() => {
    if (globalProps?.onGlobalStateChange) {
      globalProps.onGlobalStateChange((state: any) => {
        if (state.cartItems) setCartItems(state.cartItems);
        if (state.comparedProductIds) setComparedIds(state.comparedProductIds);
      }, true);
    }
  }, [globalProps]);

  const handleAddToCart = (product: Product) => {
    const existing = cartItems.find((item) => item.id === product.id);
    let updated: CartItem[];
    if (existing) {
      updated = cartItems.map((item) =>
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      updated = [...cartItems, { id: product.id, name: product.name, price: product.price, quantity: 1 }];
    }

    setCartItems(updated);

    // Sync to Qiankun Global State
    if (globalProps?.setGlobalState) {
      globalProps.setGlobalState({
        cartItems: updated,
        lastAction: `[subapp-products] Added "${product.name}" to cart`,
      });
    }
  };

  const handleToggleCompare = (product: Product) => {
    let updated: string[];
    if (comparedIds.includes(product.id)) {
      updated = comparedIds.filter((id) => id !== product.id);
    } else {
      if (comparedIds.length >= 4) {
        alert('You can compare a maximum of 4 products at a time.');
        return;
      }
      updated = [...comparedIds, product.id];
    }

    setComparedIds(updated);

    if (globalProps?.setGlobalState) {
      globalProps.setGlobalState({
        comparedProductIds: updated,
        lastAction: `[subapp-products] Updated compare list (${updated.length} items)`,
      });
    }
  };

  const filteredProducts = MOCK_PRODUCTS.filter((p) => {
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div style={{ padding: '8px' }}>
      {/* Header with Search and Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', margin: 0, color: '#0f172a' }}>📦 Product Catalog</h2>
          <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
            Managed by <strong>subapp-products</strong> (Port 4001 via Qiankun UMD)
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              fontSize: '0.875rem',
            }}
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              fontSize: '0.875rem',
              backgroundColor: '#fff',
            }}
          >
            <option value="All">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Audio">Audio</option>
            <option value="Wearables">Wearables</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
        {filteredProducts.map((product) => {
          const isCompared = comparedIds.includes(product.id);
          return (
            <div
              key={product.id}
              style={{
                background: '#ffffff',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '3.5rem', textAlign: 'center', margin: '12px 0' }}>{product.image}</div>
                <span
                  style={{
                    display: 'inline-block',
                    background: '#e0f2fe',
                    color: '#0369a1',
                    fontSize: '0.75rem',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontWeight: 600,
                    marginBottom: '8px',
                  }}
                >
                  {product.category}
                </span>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#1e293b' }}>{product.name}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#059669' }}>
                    ${product.price.toFixed(2)}
                  </span>
                  <span style={{ fontSize: '0.875rem', color: '#d97706' }}>⭐ {product.rating}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  onClick={() => setSelectedProduct(product)}
                  style={{
                    padding: '8px',
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    color: '#334155',
                  }}
                >
                  View Details
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleAddToCart(product)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: '#2563eb',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: 'bold',
                    }}
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={() => handleToggleCompare(product)}
                    style={{
                      padding: '10px 14px',
                      background: isCompared ? '#ef4444' : '#64748b',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                    }}
                  >
                    {isCompared ? 'Remove' : 'Compare'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for Product Details */}
      {selectedProduct && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: '#ffffff',
              padding: '32px',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '90%',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
            }}
          >
            <div style={{ fontSize: '4rem', textAlign: 'center' }}>{selectedProduct.image}</div>
            <h2 style={{ marginTop: '8px', marginBottom: '4px', color: '#0f172a' }}>{selectedProduct.name}</h2>
            <p style={{ color: '#059669', fontSize: '1.5rem', fontWeight: 'bold', margin: '8px 0' }}>
              ${selectedProduct.price.toFixed(2)}
            </p>

            <h4 style={{ marginTop: '16px', marginBottom: '8px', color: '#334155' }}>Key Specifications:</h4>
            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              {Object.entries(selectedProduct.specs).map(([key, val]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '0.875rem' }}>
                  <span style={{ color: '#64748b' }}>{key}:</span>
                  <span style={{ fontWeight: 600, color: '#1e293b' }}>{val}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setSelectedProduct(null)}
              style={{
                marginTop: '20px',
                width: '100%',
                padding: '10px',
                background: '#475569',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsApp;
