import React from 'react';

export interface ProductSpec {
  id: string;
  name: string;
  price: number;
  specs: Record<string, string>;
}

export interface CompareAppProps {
  comparedProducts?: ProductSpec[];
  onRemove?: (id: string) => void;
}

export const CompareApp: React.FC<CompareAppProps> = ({ comparedProducts = [], onRemove }) => {
  if (comparedProducts.length === 0) {
    return (
      <div
        style={{
          padding: '60px',
          textAlign: 'center',
          background: '#ffffff',
          borderRadius: '12px',
          border: '2px dashed #cbd5e1',
        }}
      >
        <h3 style={{ color: '#475569', marginBottom: '8px' }}>No Products Selected for Comparison</h3>
        <p style={{ color: '#94a3b8', margin: 0 }}>
          Go back to the Products Catalog and click "Compare" on items to view side-by-side specifications.
        </p>
      </div>
    );
  }

  // Collect unique spec keys across all compared products
  const allSpecKeys = Array.from(
    new Set(comparedProducts.flatMap((p) => Object.keys(p.specs || {})))
  );

  return (
    <div style={{ background: '#ffffff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '16px', color: '#0f172a' }}>
        Product Comparison ({comparedProducts.length} Items)
      </h2>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '12px', width: '200px', background: '#f8fafc' }}>Feature</th>
              {comparedProducts.map((p) => (
                <th key={p.id} style={{ padding: '12px', minWidth: '200px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '1.05rem' }}>{p.name}</span>
                    {onRemove && (
                      <button
                        onClick={() => onRemove(p.id)}
                        style={{
                          background: '#fee2e2',
                          color: '#ef4444',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          padding: '2px 8px',
                          fontSize: '0.75rem',
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <div style={{ color: '#059669', fontSize: '1rem', marginTop: '4px' }}>${p.price.toFixed(2)}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allSpecKeys.map((key) => (
              <tr key={key} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px', fontWeight: 'bold', background: '#f8fafc', color: '#475569' }}>
                  {key}
                </td>
                {comparedProducts.map((p) => (
                  <td key={p.id} style={{ padding: '12px', color: '#1e293b' }}>
                    {p.specs?.[key] || '—'}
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
