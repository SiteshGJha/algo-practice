import React, { useState, useEffect } from 'react';
import { subscribeToGlobalState, getGlobalState } from './state';
import { telemetry } from './telemetry';
import { GlobalStoreState, TelemetryLog } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TelemetryDrawer } from './components/TelemetryDrawer';

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname || '/products');
  const [globalState, setGlobalState] = useState<GlobalStoreState>(getGlobalState());
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [errorCount, setErrorCount] = useState<number>(0);

  useEffect(() => {
    // Subscribe to global cross-MFE state
    const unsubState = subscribeToGlobalState((state) => {
      setGlobalState(state);
    });

    // Subscribe to telemetry to track error badges
    const unsubTelemetry = telemetry.subscribe((logs: TelemetryLog[]) => {
      setErrorCount(logs.filter((l) => l.type === 'error').length);
    });

    // Listen to browser navigation changes
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);

    // Default redirect to /products if at root
    if (window.location.pathname === '/') {
      window.history.replaceState(null, '', '/products');
      setCurrentPath('/products');
    }

    return () => {
      unsubState();
      unsubTelemetry();
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigateTo = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState(null, '', path);
      setCurrentPath(path);
      telemetry.log({
        type: 'lifecycle',
        mfeDomain: 'main-shell',
        message: `Navigated to ${path}`,
      });
    }
  };

  const totalCartCount = globalState.cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Shell Navigation Bar */}
      <header
        style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => navigateTo('/products')}>
            <span style={{ fontSize: '1.5rem' }}>🛍️</span>
            <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              MicroStore v2
            </h1>
          </div>
          <span
            style={{
              fontSize: '0.75rem',
              background: '#2563eb',
              color: '#ffffff',
              padding: '2px 8px',
              borderRadius: '999px',
              fontWeight: 600,
            }}
          >
            Qiankun Engine (single-spa)
          </span>
        </div>

        <nav style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={() => navigateTo('/products')}
            style={{
              background: currentPath.startsWith('/products') ? '#2563eb' : 'transparent',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '0.9rem',
            }}
          >
            Catalog
          </button>

          <button
            onClick={() => navigateTo('/compare')}
            style={{
              background: currentPath.startsWith('/compare') ? '#2563eb' : 'transparent',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Compare{' '}
            <span
              style={{
                background: '#475569',
                color: '#fff',
                padding: '2px 6px',
                borderRadius: '10px',
                fontSize: '0.75rem',
              }}
            >
              {globalState.comparedProductIds.length}
            </span>
          </button>

          <button
            onClick={() => navigateTo('/cart')}
            style={{
              background: currentPath.startsWith('/cart') ? '#2563eb' : 'transparent',
              color: '#fff',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            Cart{' '}
            <span
              style={{
                background: totalCartCount > 0 ? '#ef4444' : '#475569',
                color: '#fff',
                padding: '2px 7px',
                borderRadius: '10px',
                fontSize: '0.75rem',
                fontWeight: 700,
              }}
            >
              {totalCartCount}
            </span>
          </button>

          {globalState.user ? (
            <div
              onClick={() => navigateTo('/auth')}
              style={{
                cursor: 'pointer',
                fontSize: '0.85rem',
                background: '#1e293b',
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #334155',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>👤</span> {globalState.user.name}
            </div>
          ) : (
            <button
              onClick={() => navigateTo('/auth')}
              style={{
                background: currentPath.startsWith('/auth') ? '#2563eb' : '#334155',
                color: '#fff',
                border: 'none',
                padding: '8px 14px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 500,
                fontSize: '0.85rem',
              }}
            >
              Sign In
            </button>
          )}

          {/* Telemetry Drawer Toggle */}
          <button
            onClick={() => setIsDrawerOpen(!isDrawerOpen)}
            style={{
              marginLeft: '8px',
              background: '#334155',
              color: '#38bdf8',
              border: '1px solid #475569',
              padding: '8px 14px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>📊</span> Observability
            {errorCount > 0 && (
              <span
                style={{
                  background: '#ef4444',
                  color: '#ffffff',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                }}
              >
                {errorCount}
              </span>
            )}
          </button>
        </nav>
      </header>

      {/* Main Viewport where Qiankun mounts active micro-frontend */}
      <main style={{ flex: 1, padding: '24px', maxWidth: '1280px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <ErrorBoundary>
          {/* Qiankun renders the matched subapp into this div */}
          <div id="subapp-viewport" style={{ minHeight: '400px' }}></div>
        </ErrorBoundary>
      </main>

      {/* Telemetry & Observability Drawer */}
      <TelemetryDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </div>
  );
};

export default App;
