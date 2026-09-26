import { initGlobalState, MicroAppStateActions } from 'qiankun';
import { GlobalStoreState } from './types';
import { telemetry } from './telemetry';

export const initialGlobalState: GlobalStoreState = {
  user: null,
  cartItems: [],
  comparedProductIds: [],
  lastAction: 'App initialized',
};

// Initialize Qiankun global state
export const qiankunActions: MicroAppStateActions = initGlobalState(initialGlobalState);

// Current in-memory cache of the global state for host shell consumption
let currentState: GlobalStoreState = { ...initialGlobalState };
const stateSubscribers = new Set<(state: GlobalStoreState) => void>();

qiankunActions.onGlobalStateChange((newState: any, prev: any) => {
  currentState = { ...currentState, ...newState };

  if (newState.lastAction && newState.lastAction !== prev?.lastAction) {
    let domain: 'main-shell' | 'subapp-products' | 'subapp-cart' | 'subapp-auth' = 'main-shell';
    if (newState.lastAction.includes('[subapp-products]')) domain = 'subapp-products';
    else if (newState.lastAction.includes('[subapp-cart]')) domain = 'subapp-cart';
    else if (newState.lastAction.includes('[subapp-auth]')) domain = 'subapp-auth';

    telemetry.log({
      type: 'action',
      mfeDomain: domain,
      message: newState.lastAction,
      details: newState,
    });
  }

  stateSubscribers.forEach((fn) => fn(currentState));
});

export const getGlobalState = (): GlobalStoreState => currentState;

export const updateGlobalState = (partial: Partial<GlobalStoreState>) => {
  qiankunActions.setGlobalState(partial);
};

export const subscribeToGlobalState = (callback: (state: GlobalStoreState) => void): (() => void) => {
  stateSubscribers.add(callback);
  callback(currentState);
  return () => stateSubscribers.delete(callback);
};
