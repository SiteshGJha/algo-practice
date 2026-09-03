import React from 'react';
import ReactDOM from 'react-dom/client';
import ProductsApp from './ProductsApp';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<ProductsApp />);
}
