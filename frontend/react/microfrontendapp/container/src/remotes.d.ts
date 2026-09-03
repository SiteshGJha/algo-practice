declare module 'mfe_auth/AuthApp' {
  import React from 'react';
  export interface AuthAppProps {
    onLoginSuccess?: (user: { email: string; name: string }) => void;
  }
  const AuthApp: React.ComponentType<AuthAppProps>;
  export default AuthApp;
}

declare module 'mfe_products/ProductsApp' {
  import React from 'react';
  export interface Product {
    id: string;
    name: string;
    price: number;
    category: string;
    image: string;
    rating: number;
    specs: Record<string, string>;
  }
  export interface ProductsAppProps {
    onAddToCart?: (product: Product) => void;
    onToggleCompare?: (product: Product) => void;
    selectedCompareIds?: string[];
  }
  const ProductsApp: React.ComponentType<ProductsAppProps>;
  export default ProductsApp;
}

declare module 'mfe_products/CompareApp' {
  import React from 'react';
  export interface CompareAppProps {
    comparedProducts?: Array<{
      id: string;
      name: string;
      price: number;
      specs: Record<string, string>;
    }>;
    onRemove?: (id: string) => void;
  }
  const CompareApp: React.ComponentType<CompareAppProps>;
  export default CompareApp;
}

declare module 'mfe_cart/CartApp' {
  import React from 'react';
  export interface CartItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
  }
  export interface CartAppProps {
    items?: CartItem[];
    onUpdateQuantity?: (id: string, delta: number) => void;
    onCheckout?: () => void;
  }
  const CartApp: React.ComponentType<CartAppProps>;
  export default CartApp;
}
