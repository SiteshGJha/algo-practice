'use client';

import React, { useState } from 'react';
import { Smartphone, Code } from 'lucide-react';

interface Props {
  schema: any;
}

export const SduiLivePreview: React.FC<Props> = ({ schema }) => {
  const [viewMode, setViewMode] = useState<'preview' | 'json'>('preview');

  if (!schema || !schema.root) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center text-slate-500 text-sm">
        Configure widgets to preview live SDUI schema...
      </div>
    );
  }

  const stockCards = schema.root.children?.find((c: any) => c.id === 'stocks-grid')?.children || [];

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 flex flex-col h-full">
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <h3 className="font-bold text-white text-base">Live SDUI Screen Preview</h3>
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setViewMode('preview')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold transition-colors ${
              viewMode === 'preview' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Mobile View
          </button>
          <button
            onClick={() => setViewMode('json')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold transition-colors ${
              viewMode === 'json' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Code className="w-3.5 h-3.5" /> Raw JSON
          </button>
        </div>
      </div>

      {viewMode === 'preview' ? (
        /* Mobile Simulator Shell */
        <div className="mx-auto w-full max-w-sm bg-slate-950 rounded-3xl border-4 border-slate-800 p-4 space-y-4 shadow-2xl overflow-hidden min-h-[480px]">
          <div className="w-20 h-4 bg-slate-800 rounded-full mx-auto mb-2" />
          
          <div className="space-y-1 border-b border-slate-800 pb-3">
            <h4 className="font-bold text-white text-base">{schema.root.children?.[0]?.props?.title || schema.title}</h4>
            <p className="text-xs text-slate-400">{schema.root.children?.[0]?.props?.subtitle || `Version v${schema.version}`}</p>
          </div>

          <div className="p-3 bg-amber-950/60 border border-amber-500/40 rounded-lg text-xs text-amber-200">
            🔔 Live Alert Banner (SDUI Widget)
          </div>

          <div className="space-y-3">
            {stockCards.map((node: any) => {
              const { symbol, company, price, changePercent, marketCap } = node.props || {};
              const isPositive = (changePercent || 0) >= 0;
              return (
                <div key={node.id} className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-blue-400 font-bold text-sm">{symbol}</span>
                      <p className="text-xs text-slate-300 font-medium">{company}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-white">${price}</p>
                      <p className={`text-xs font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {isPositive ? '+' : ''}{changePercent}%
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80 flex justify-between text-[10px] text-slate-500">
                    <span>Cap: {marketCap}</span>
                    <span className="text-blue-400 font-semibold">{node.action?.type}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Raw JSON Editor View */
        <pre className="bg-slate-950 p-4 rounded-xl text-xs font-mono text-emerald-400 overflow-auto max-h-[500px] border border-slate-800">
          {JSON.stringify(schema, null, 2)}
        </pre>
      )}
    </div>
  );
};
