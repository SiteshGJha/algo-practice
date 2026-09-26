import './public-path';
import React from 'react';
import ReactDOM from 'react-dom/client';
import ProductsApp from './ProductsApp';
import CompareApp from './CompareApp';

let root: ReactDOM.Root | null = null;

function render(props: any = {}) {
  const { container } = props;
  const target = container ? container.querySelector('#root') : document.querySelector('#root');
  if (!target) return;

  // Clean up existing root if present to avoid dual-mounting warnings
  if (root) {
    root.unmount();
    root = null;
  }

  root = ReactDOM.createRoot(target);

  // Check subRoute from props or browser location
  const view = props.view || (window.location.pathname.includes('compare') ? 'compare' : 'products');

  root.render(
    <React.StrictMode>
      {view === 'compare' ? (
        <CompareApp globalProps={props} />
      ) : (
        <ProductsApp globalProps={props} />
      )}
    </React.StrictMode>
  );
}

// Standalone mode execution
if (!(window as any).__POWERED_BY_QIANKUN__) {
  render();
}

export async function bootstrap() {
  console.log('[subapp-products] bootstrap lifecycle');
}

export async function mount(props: any) {
  console.log('[subapp-products] mount lifecycle with props:', props);
  render(props);
}

export async function unmount() {
  console.log('[subapp-products] unmount lifecycle');
  if (root) {
    root.unmount();
    root = null;
  }
}

export async function update(props: any) {
  console.log('[subapp-products] update lifecycle');
  render(props);
}
