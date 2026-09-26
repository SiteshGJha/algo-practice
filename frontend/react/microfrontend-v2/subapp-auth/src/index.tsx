import './public-path';
import React from 'react';
import ReactDOM from 'react-dom/client';
import AuthApp from './AuthApp';

let root: ReactDOM.Root | null = null;

function render(props: any = {}) {
  const { container } = props;
  const target = container ? container.querySelector('#root') : document.querySelector('#root');
  if (!target) return;

  if (root) {
    root.unmount();
    root = null;
  }

  root = ReactDOM.createRoot(target);
  root.render(
    <React.StrictMode>
      <AuthApp globalProps={props} />
    </React.StrictMode>
  );
}

// Standalone mode execution
if (!(window as any).__POWERED_BY_QIANKUN__) {
  render();
}

export async function bootstrap() {
  console.log('[subapp-auth] bootstrap lifecycle');
}

export async function mount(props: any) {
  console.log('[subapp-auth] mount lifecycle with props:', props);
  render(props);
}

export async function unmount() {
  console.log('[subapp-auth] unmount lifecycle');
  if (root) {
    root.unmount();
    root = null;
  }
}

export async function update(props: any) {
  console.log('[subapp-auth] update lifecycle');
  render(props);
}
