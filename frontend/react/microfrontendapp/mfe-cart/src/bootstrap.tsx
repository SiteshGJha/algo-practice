import React from 'react';
import ReactDOM from 'react-dom/client';
import CartApp from './CartApp';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <CartApp
      items={[{ id: '1', name: 'Sample Item', price: 99.99, quantity: 1 }]}
      onUpdateQuantity={(id, d) => console.log('qty change', id, d)}
    />
  );
}
