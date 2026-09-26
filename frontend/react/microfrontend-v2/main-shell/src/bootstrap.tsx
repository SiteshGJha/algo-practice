import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initQiankun } from './qiankun';

const container = document.getElementById('main-root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );

  // Initialize Qiankun after the host DOM shell is mounted
  initQiankun();
}
