import React, { useState } from 'react';

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  specs: Record<string, string>;
}

const MOCK_PRODUCTS: Product[] = [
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
  onAddToCart?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  selectedCompareIds?: string[];
}

export const ProductsApp: React.FC<ProductsAppProps> = ({
  onAddToCart,
  onToggleCompare,
  selectedCompareIds = [],
}) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.75rem', margin: 0, color: '#0f172a' }}>Product Catalog</h2>
        <span style={{ color: '#64748b', fontSize: '0.9rem' }}>Showing {MOCK_PRODUCTS.length} Featured Products</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '24px' }}>
        {MOCK_PRODUCTS.map((product) => {
          const isCompared = selectedCompareIds.includes(product.id);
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
                <div style={{ fontSize: '3rem', textAlign: 'center', margin: '12px 0' }}>{product.image}</div>
                <span
                  style={{
                    display: 'inline-block',
                    background: '#f1f5f9',
                    color: '#475569',
                    fontSize: '0.75rem',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    marginBottom: '8px',
                  }}
                >
                  {product.category}
                </span>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#1e293b' }}>{product.name}</h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#059669' }}>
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
                  }}
                >
                  View Details
                </button>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => onAddToCart && onAddToCart(product)}
                    style={{
                      flex: 1,
                      padding: '8px',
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
                    onClick={() => onToggleCompare && onToggleCompare(product)}
                    style={{
                      padding: '8px 12px',
                      background: isCompared ? '#dc2626' : '#64748b',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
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
            <h2 style={{ marginTop: '8px', marginBottom: '4px' }}>{selectedProduct.name}</h2>
            <p style={{ color: '#059669', fontSize: '1.5rem', fontWeight: 'bold', margin: '8px 0' }}>
              ${selectedProduct.price.toFixed(2)}
            </p>

            <h4 style={{ marginTop: '16px', marginBottom: '8px' }}>Key Specifications:</h4>
            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
              {Object.entries(selectedProduct.specs).map(([key, val]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: '0.875rem' }}>
                  <span style={{ color: '#64748b' }}>{key}:</span>
                  <span style={{ fontWeight: 500 }}>{val}</span>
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
