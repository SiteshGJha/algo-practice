import { SduiPageSchema } from './types';

export const STOCKS_LIST_SCHEMA: SduiPageSchema = {
  pageId: 'stocks_dashboard',
  title: 'Markets & Stocks SDUI',
  version: '2.4.0',
  root: {
    id: 'root-container',
    type: 'container',
    style: { padding: 16, backgroundColor: '#0f172a' },
    children: [
      {
        id: 'header-banner',
        type: 'header',
        props: {
          title: '📈 Server-Driven Financial Markets',
          subtitle: 'Schema-driven React Native UI Engine',
        },
      },
      {
        id: 'inapp-banner-widget',
        type: 'notification_banner',
      },
      {
        id: 'stocks-grid',
        type: 'container',
        style: { marginTop: 16 },
        children: [
          {
            id: 'stock-aapl',
            type: 'stock_card',
            props: {
              symbol: 'AAPL',
              company: 'Apple Inc.',
              price: 185.4,
              changePercent: 1.17,
              marketCap: '$2.85T',
            },
            action: {
              type: 'TRIGGER_PUSH_NOTIFICATION',
              payload: { title: 'AAPL Alert', body: 'Apple stock rose +1.17% today!' },
            },
          },
          {
            id: 'stock-nvda',
            type: 'stock_card',
            props: {
              symbol: 'NVDA',
              company: 'NVIDIA Corp.',
              price: 721.33,
              changePercent: 3.51,
              marketCap: '$1.78T',
            },
            action: {
              type: 'SEND_EMAIL',
              payload: { symbol: 'NVDA', price: 721.33 },
            },
          },
          {
            id: 'stock-tsla',
            type: 'stock_card',
            props: {
              symbol: 'TSLA',
              company: 'Tesla Inc.',
              price: 198.8,
              changePercent: -2.12,
              marketCap: '$631.5B',
            },
          },
        ],
      },
    ],
  },
};

export const AUTH_SCHEMA: SduiPageSchema = {
  pageId: 'auth_screen',
  title: 'Authentication SDUI',
  version: '1.0.0',
  root: {
    id: 'auth-container',
    type: 'container',
    style: { padding: 24, backgroundColor: '#0f172a' },
    children: [
      {
        id: 'auth-header',
        type: 'header',
        props: {
          title: '🔐 Investor Portal',
          subtitle: 'Login or create account via dynamic SDUI forms',
        },
      },
      {
        id: 'auth-form-component',
        type: 'auth_form',
      },
    ],
  },
};

export const COMPARE_STOCKS_SCHEMA: SduiPageSchema = {
  pageId: 'compare_stocks_screen',
  title: 'Stock Comparison SDUI',
  version: '1.2.0',
  root: {
    id: 'compare-container',
    type: 'container',
    style: { padding: 16, backgroundColor: '#0f172a' },
    children: [
      {
        id: 'compare-header',
        type: 'header',
        props: {
          title: '⚖️ Stock Comparison Matrix',
          subtitle: 'Compare key metrics across market leaders',
        },
      },
      {
        id: 'compare-widget',
        type: 'stock_compare',
      },
    ],
  },
};
