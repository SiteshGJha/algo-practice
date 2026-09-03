'use client';

import React, { useState } from 'react';
import { SduiBuilderForm } from '@/components/SduiBuilderForm';
import { SduiLivePreview } from '@/components/SduiLivePreview';
import { LayoutGrid, Sparkles } from 'lucide-react';

export default function SduiBuilderAdminPage() {
  const [currentSchema, setCurrentSchema] = useState<any>({
    pageId: 'stocks_dashboard',
    title: 'Markets & Stocks SDUI',
    version: '2.5.0',
    root: {
      id: 'root-container',
      type: 'container',
      style: { padding: 16, backgroundColor: '#0f172a' },
      children: [
        {
          id: 'header-banner',
          type: 'header',
          props: { title: '📈 Markets & Stocks SDUI', subtitle: 'SDUI Version v2.5.0' },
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
              id: 'stock-nvda',
              type: 'stock_card',
              props: { symbol: 'NVDA', company: 'NVIDIA Corp.', price: 721.33, changePercent: 3.51, marketCap: '$1.78T' },
              action: { type: 'SEND_EMAIL', payload: { symbol: 'NVDA' } },
            },
            {
              id: 'stock-aapl',
              type: 'stock_card',
              props: { symbol: 'AAPL', company: 'Apple Inc.', price: 185.4, changePercent: 1.17, marketCap: '$2.85T' },
              action: { type: 'TRIGGER_PUSH_NOTIFICATION', payload: { title: 'AAPL Alert' } },
            },
          ],
        },
      ],
    },
  });

  return (
    <div className="space-y-6 py-4">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-purple-500/20 text-purple-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-purple-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Admin Studio
            </span>
            <span className="bg-blue-500/20 text-blue-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-500/30">
              FastAPI Integration
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white mt-2">
            SDUI Card & Layout Schema Studio
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Generate new stock cards, layout widgets, and list schemas. Publish directly to the FastAPI server (`/api/v1/sdui/schemas`).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Form Generator Panel */}
        <SduiBuilderForm onSchemaUpdate={(s) => setCurrentSchema(s)} />

        {/* Live Preview Panel */}
        <SduiLivePreview schema={currentSchema} />
      </div>
    </div>
  );
}
