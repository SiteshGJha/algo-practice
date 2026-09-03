import React from 'react';
import { StockTable } from '@/components/StockTable';

export const metadata = {
  title: 'Stock Market & Search — FinPortal SSR',
};

export default function StocksPage() {
  return (
    <div className="space-y-6 py-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Equity & Stock Market Search</h1>
        <p className="text-sm text-slate-400 mt-1">
          Real-time server-assisted stock view with debounced query search and instant template email reports.
        </p>
      </div>

      <StockTable />
    </div>
  );
}
