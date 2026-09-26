# MicroStore v2: Micro Frontend Architecture with Qiankun (single-spa)

This project demonstrates a production-grade, staff-level **Micro Frontend (MFE) v2 architecture** built using **Qiankun** (built on top of `single-spa`) and **React 18**, comparing directly against the Webpack Module Federation approach in `microfrontendapp (v1)`.

---

## 1. Architectural Comparison: Qiankun (v2) vs. Module Federation (v1)

| Dimension | v1: Webpack Module Federation | v2: Qiankun (single-spa Engine) |
| :--- | :--- | :--- |
| **Composition Model** | Runtime JS chunk federation via Webpack container plugin | HTML Entry parsing + Lifecycle Orchestration (`bootstrap`, `mount`, `unmount`) |
| **Bundler Dependency** | Hard lock-in to Webpack 5 or Rspack | **Bundler Agnostic:** Sub-apps can use Webpack, Vite, Rollup, or esbuild |
| **JS Isolation & Sandboxing** | **None:** All remotes execute in shared global `window` scope | **Proxy Sandbox:** Each sub-app runs inside a virtual `Proxy(window)` |
| **CSS Style Isolation** | Manual namespace conventions or CSS Modules | **Automatic Scoping:** `experimentalStyleIsolation` prefixes CSS rules with `[data-qiankun="..."]` |
| **Inter-MFE Data Sharing** | Callback prop drilling or custom events | **Centralized Reactive State:** Powered by Qiankun's `initGlobalState` store |
| **Error Containment & Telemetry**| Basic React Suspense; unhandled remote errors can crash host | **Centralized Observability:** Uncaught handlers attribute errors directly to `mfeDomain` |

---

## 2. Directory Structure

```text
frontend/react/microfrontend-v2/
├── package.json                 # Monorepo scripts (start:all, build:all)
├── README.md                    # Architecture documentation
├── main-shell/                  # Host Shell & Orchestrator (Port 4000)
│   ├── src/
│   │   ├── qiankun.ts           # registerMicroApps, start(), uncaught error handlers
│   │   ├── state.ts             # initGlobalState reactive state management
│   │   ├── telemetry.ts         # Centralized telemetry, logging & error attribution
│   │   ├── App.tsx              # Host Navbar, Subapp Viewport (#subapp-viewport)
│   │   └── components/
│   │       ├── ErrorBoundary.tsx    # Blast-radius containment boundary
│   │       └── TelemetryDrawer.tsx  # Visual observability dashboard & state inspector
│   └── webpack.config.js        # Port 4000
│
├── subapp-products/             # Product Catalog & Comparison Micro-App (Port 4001)
│   ├── src/
│   │   ├── public-path.ts       # Dynamic webpack public path for Qiankun
│   │   ├── index.tsx            # Exports { bootstrap, mount, unmount, update }
│   │   ├── ProductsApp.tsx      # Catalog with search, filter, and "Add to Cart"
│   │   └── CompareApp.tsx       # Matrix comparison view
│   └── webpack.config.js        # UMD library output + CORS headers
│
├── subapp-cart/                 # Shopping Cart & Checkout Micro-App (Port 4002)
│   ├── src/
│   │   ├── public-path.ts
│   │   ├── index.tsx            # Qiankun lifecycle exports
│   │   └── CartApp.tsx          # Cart items, quantity controls, tax calculation, checkout
│   └── webpack.config.js        # UMD library output + CORS headers
│
└── subapp-auth/                 # Authentication & Session Micro-App (Port 4003)
    ├── src/
    │   ├── public-path.ts
    │   ├── index.tsx            # Qiankun lifecycle exports
    │   └── AuthApp.tsx          # Login & registration forms updating global session
    └── webpack.config.js        # UMD library output + CORS headers
```

---

## 3. How Qiankun Works Under the Hood

### A. Lifecycle Management Contract
Each sub-application exports three mandatory lifecycle functions:

```typescript
// 1. bootstrap: Called once when the subapp code is downloaded
export async function bootstrap() {
  console.log('[subapp] bootstrapped');
}

// 2. mount: Called whenever the subapp route is activated
export async function mount(props: any) {
  const container = props.container
    ? props.container.querySelector('#root')
    : document.getElementById('root');

  root = ReactDOM.createRoot(container);
  root.render(<App globalProps={props} />);
}

// 3. unmount: Called when navigating away to cleanly release memory & DOM
export async function unmount() {
  if (root) {
    root.unmount();
    root = null;
  }
}
```

### B. JavaScript Sandboxing (`Proxy` Sandbox)
When `subapp-products` executes:
* Qiankun creates a `new Proxy(window, ...)` specific to that sub-application.
* If a sub-application writes `window.userToken = 'secret'`, it mutates the virtual window proxy.
* When the sub-application unmounts, the proxy is detached, completely resetting global scope side effects.

### C. CSS Isolation (`experimentalStyleIsolation`)
Qiankun automatically rewrites stylesheet rules at runtime:
```css
/* Original Subapp CSS */
.card { padding: 16px; }

/* Rewritten by Qiankun */
div[data-qiankun="subapp-products"] .card { padding: 16px; }
```
This ensures zero CSS leakage into other micro-frontends or the host shell.

---

## 4. Cross-MFE Data Aggregation & Observability

### Real-Time Global State (`main-shell/src/state.ts`)
```typescript
const actions = initGlobalState({
  user: null,
  cartItems: [],
  comparedProductIds: [],
  lastAction: 'App initialized'
});
```
* When a user adds an item in `subapp-products`, it invokes `props.setGlobalState({ cartItems: [...] })`.
* `main-shell` instantly updates its navbar badge.
* When switching to `/cart`, `subapp-cart` mounts and receives the populated cart state automatically.

### Telemetry & Error Attribution (`main-shell/src/telemetry.ts`)
* All errors (runtime exceptions, network failures, bad asset fetches) are caught by `addGlobalUncaughtErrorHandler` and `ErrorBoundary`.
* Errors are attributed to the culprit micro-frontend (`mfeDomain: 'subapp-products' | 'subapp-cart' | 'subapp-auth' | 'main-shell'`).
* The **📊 Observability Drawer** provides real-time visibility into active sub-apps, lifecycle logs, global state JSON, and error logs.

---

## 5. How to Run

### Install Dependencies
Dependencies are already configured. If needed:
```bash
npm --prefix main-shell install
npm --prefix subapp-products install
npm --prefix subapp-cart install
npm --prefix subapp-auth install
```

### Build All Applications (Production verification)
```bash
npm run build:all
```

### Start All Applications (Development)
```bash
npm run start:all
```

Port Allocation:
* **Host Shell:** `http://localhost:4000`
* **Products Subapp:** `http://localhost:4001`
* **Cart Subapp:** `http://localhost:4002`
* **Auth Subapp:** `http://localhost:4003`
