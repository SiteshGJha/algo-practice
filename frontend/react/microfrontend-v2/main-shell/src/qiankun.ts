import { registerMicroApps, start, addGlobalUncaughtErrorHandler } from 'qiankun';
import { telemetry } from './telemetry';

export function initQiankun() {
  // Register micro-frontends with HTML entry points
  registerMicroApps(
    [
      {
        name: 'subapp-products',
        entry: '//localhost:4001',
        container: '#subapp-viewport',
        activeRule: (location) =>
          location.pathname === '/' ||
          location.pathname.startsWith('/products') ||
          location.pathname.startsWith('/compare'),
        props: {
          shellName: 'MicroStore Shell v2',
        },
      },
      {
        name: 'subapp-cart',
        entry: '//localhost:4002',
        container: '#subapp-viewport',
        activeRule: (location) => location.pathname.startsWith('/cart'),
        props: {
          shellName: 'MicroStore Shell v2',
        },
      },
      {
        name: 'subapp-auth',
        entry: '//localhost:4003',
        container: '#subapp-viewport',
        activeRule: (location) => location.pathname.startsWith('/auth'),
        props: {
          shellName: 'MicroStore Shell v2',
        },
      },
    ],
    {
      beforeLoad: [
        async (app) => {
          telemetry.log({
            type: 'lifecycle',
            mfeDomain: app.name as any,
            message: `[${app.name}] Assets downloading (beforeLoad)...`,
          });
        },
      ],
      beforeMount: [
        async (app) => {
          telemetry.log({
            type: 'lifecycle',
            mfeDomain: app.name as any,
            message: `[${app.name}] Mounting to DOM viewport (beforeMount)...`,
          });
        },
      ],
      afterMount: [
        async (app) => {
          telemetry.log({
            type: 'lifecycle',
            mfeDomain: app.name as any,
            message: `[${app.name}] Successfully mounted and interactive (afterMount).`,
          });
        },
      ],
      beforeUnmount: [
        async (app) => {
          telemetry.log({
            type: 'lifecycle',
            mfeDomain: app.name as any,
            message: `[${app.name}] Unmounting (beforeUnmount)...`,
          });
        },
      ],
      afterUnmount: [
        async (app) => {
          telemetry.log({
            type: 'lifecycle',
            mfeDomain: app.name as any,
            message: `[${app.name}] Unmounted, memory & DOM cleaned up (afterUnmount).`,
          });
        },
      ],
    }
  );

  // Global uncaught error handler (network timeouts, script eval errors, etc.)
  addGlobalUncaughtErrorHandler((event: any) => {
    console.error('[Qiankun Global Error Handler]', event);
    telemetry.captureError(event?.reason || event?.message || event);
  });

  // Start Qiankun with JS Proxy Sandboxing & Scoped CSS Isolation enabled
  start({
    sandbox: {
      strictStyleIsolation: false,
      experimentalStyleIsolation: true, // Scopes CSS by prefixing selectors with [data-qiankun="..."]
    },
    prefetch: 'all', // Prefetches assets of inactive sub-apps in background
  });

  telemetry.log({
    type: 'lifecycle',
    mfeDomain: 'main-shell',
    message: 'Qiankun engine initialized with Proxy Sandboxing & CSS Scoping',
  });
}
