export interface User {
  email: string;
  name: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface GlobalStoreState {
  user: User | null;
  cartItems: CartItem[];
  comparedProductIds: string[];
  lastAction: string;
}

export interface TelemetryLog {
  id: string;
  timestamp: string;
  type: 'lifecycle' | 'error' | 'state_change' | 'action';
  mfeDomain: 'main-shell' | 'subapp-products' | 'subapp-cart' | 'subapp-auth';
  message: string;
  details?: any;
}
