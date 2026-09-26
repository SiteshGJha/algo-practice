import React, { useState, useEffect } from 'react';
import { MOCK_PRODUCTS, Product } from './ProductsApp';

export interface CompareAppProps {
  globalProps?: {
    onGlobalStateChange?: (callback: (state: any, prev: any) => void, fireImmediately?: boolean) => void;
    setGlobalState?: (state: any) => boolean;
    [key: string]: any;
  };
}

export const CompareApp: React.FC<CompareAppProps> = ({ globalProps }) => {
  const [comparedIds, setComparedIds] = useState<string[]>([]);

  useEffect(() => {
    if (globalProps?.onGlobalStateChange) {
      globalProps.onGlobalStateChange((state: any) => {
        if (state.comparedProductIds) {
          setComparedIds(state.comparedProductIds);
        }
      }, true);
    }
  }, [globalProps]);

  const handleRemove = (id: string) => {
    const updated = comparedIds.filter((cid) => cid !== id);
    setComparedIds(updated);
    if (globalProps?.setGlobalState) {
      globalProps.setGlobalState({
        comparedProductIds: updated,
        lastAction: `[subapp-products] Removed product from comparison`,
      });
    }
  };

  const comparedProducts = MOCK_PRODUCTS.filter((p) => comparedIds.includes(p.id));

  if (comparedProducts.length === 0) {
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
        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>⚖️</div>
        <h3 style={{ color: '#475569', margin: '0 0 8px 0' }}>No Products Selected for Comparison</h3>
        <p style={{ color: '#94a3b8', margin: 0 }}>
          Go to the <strong>Products</strong> tab and click "Compare" on up to 4 items.
        </p>
      </div>
    );
  }

  const allSpecKeys = Array.from(
    new Set(comparedProducts.flatMap((p) => Object.keys(p.specs)))
  );

  return (
    <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', margin: '0 0 4px 0', color: '#0f172a' }}>Product Comparison</h2>
          <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Comparing {comparedProducts.length} devices</span>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr>
              <th style={{ padding: '16px', borderBottom: '2px solid #e2e8f0', width: '180px', color: '#64748b' }}>Feature</th>
              {comparedProducts.map((p) => (
                <th key={p.id} style={{ padding: '16px', borderBottom: '2px solid #e2e8f0', minWidth: '200px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '2.5rem' }}>{p.image}</span>
                    <strong style={{ margin: '8px 0 4px 0', textAlign: 'center' }}>{p.name}</strong>
                    <span style={{ color: '#059669', fontWeight: 'bold' }}>${p.price.toFixed(2)}</span>
                    <button
                      onClick={() => handleRemove(p.id)}
                      style={{
                        marginTop: '8px',
                        padding: '4px 10px',
                        background: '#fee2e2',
                        color: '#dc2626',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', fontWeight: 600, color: '#475569' }}>Category</td>
              {comparedProducts.map((p) => (
                <td key={p.id} style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', textAlign: 'center' }}>
                  {p.category}
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', fontWeight: 600, color: '#475569' }}>Rating</td>
              {comparedProducts.map((p) => (
                <td key={p.id} style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', textAlign: 'center', color: '#d97706' }}>
                  ⭐ {p.rating} / 5
                </td>
              ))}
            </tr>
            {allSpecKeys.map((key) => (
              <tr key={key}>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', fontWeight: 600, color: '#475569' }}>{key}</td>
                {comparedProducts.map((p) => (
                  <td key={p.id} style={{ padding: '14px 16px', borderBottom: '1px solid #f1f5f9', textAlign: 'center' }}>
                    {p.specs[key] || '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompareApp;
