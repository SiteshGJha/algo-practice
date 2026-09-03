'use client';

import React, { useState } from 'react';
import { Plus, Send, CheckCircle2, RefreshCw } from 'lucide-react';

interface Props {
  onSchemaUpdate: (newSchema: any) => void;
}

export const SduiBuilderForm: React.FC<Props> = ({ onSchemaUpdate }) => {
  const [pageId, setPageId] = useState('stocks_dashboard');
  const [version, setVersion] = useState('2.5.0');
  const [title, setTitle] = useState('Markets & Stocks SDUI');

  // Initial stock cards in generator
  const [cards, setCards] = useState<any[]>([
    {
      id: 'stock-nvda',
      symbol: 'NVDA',
      company: 'NVIDIA Corp.',
      price: 721.33,
      changePercent: 3.51,
      marketCap: '$1.78T',
      actionType: 'SEND_EMAIL',
    },
    {
      id: 'stock-aapl',
      symbol: 'AAPL',
      company: 'Apple Inc.',
      price: 185.4,
      changePercent: 1.17,
      marketCap: '$2.85T',
      actionType: 'TRIGGER_PUSH_NOTIFICATION',
    },
  ]);

  // Form states for adding a new card
  const [newSymbol, setNewSymbol] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newChange, setNewChange] = useState('');
  const [newCap, setNewCap] = useState('');
  const [newAction, setNewAction] = useState('TRIGGER_PUSH_NOTIFICATION');

  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState('');

  const buildFullSchema = (updatedCards: any[]) => {
    const schema = {
      pageId,
      title,
      version,
      root: {
        id: 'root-container',
        type: 'container',
        style: { padding: 16, backgroundColor: '#0f172a' },
        children: [
          {
            id: 'header-banner',
            type: 'header',
            props: { title: `📈 ${title}`, subtitle: `SDUI Version v${version}` },
          },
          {
            id: 'inapp-banner-widget',
            type: 'notification_banner',
          },
          {
            id: 'stocks-grid',
            type: 'container',
            style: { marginTop: 16 },
            children: updatedCards.map((c) => ({
              id: c.id,
              type: 'stock_card',
              props: {
                symbol: c.symbol,
                company: c.company,
                price: Number(c.price),
                changePercent: Number(c.changePercent),
                marketCap: c.marketCap,
              },
              action: {
                type: c.actionType,
                payload: { symbol: c.symbol, title: `${c.symbol} Alert` },
              },
            })),
          },
        ],
      },
    };
    onSchemaUpdate(schema);
    return schema;
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol || !newCompany || !newPrice) return;

    const newCard = {
      id: `stock-${newSymbol.toLowerCase()}-${Date.now()}`,
      symbol: newSymbol.toUpperCase(),
      company: newCompany,
      price: parseFloat(newPrice) || 100,
      changePercent: parseFloat(newChange) || 0,
      marketCap: newCap || '$10B',
      actionType: newAction,
    };

    const updated = [...cards, newCard];
    setCards(updated);
    buildFullSchema(updated);

    // Reset inputs
    setNewSymbol('');
    setNewCompany('');
    setNewPrice('');
    setNewChange('');
    setNewCap('');
  };

  const handleRemoveCard = (id: string) => {
    const updated = cards.filter((c) => c.id !== id);
    setCards(updated);
    buildFullSchema(updated);
  };

  const handlePublishSchema = async () => {
    setIsPublishing(true);
    setPublishSuccess('');
    const fullSchema = buildFullSchema(cards);

    try {
      const res = await fetch('http://localhost:8000/api/v1/sdui/schemas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page_id: pageId,
          version: version,
          title: title,
          schema_payload: fullSchema,
        }),
      });

      if (res.ok) {
        setPublishSuccess(`Successfully published SDUI layout v${version} to FastAPI!`);
      } else {
        alert('Failed to publish to FastAPI. Ensure FastAPI server is running at http://localhost:8000');
      }
    } catch (err) {
      alert('Error connecting to FastAPI at http://localhost:8000/api/v1/sdui/schemas');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div>
          <h3 className="font-bold text-white text-lg">SDUI Card & List Generator</h3>
          <p className="text-xs text-slate-400">Visually build server-driven UI schemas for mobile & web clients</p>
        </div>
        <button
          onClick={handlePublishSchema}
          disabled={isPublishing}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
        >
          {isPublishing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          Publish to FastAPI
        </button>
      </div>

      {publishSuccess && (
        <div className="p-3 bg-emerald-950 border border-emerald-500/50 text-emerald-300 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {publishSuccess}
        </div>
      )}

      {/* Page Metadata Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800/80">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Page Identifier</label>
          <input
            type="text"
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded-md text-xs focus:outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Schema Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded-md text-xs focus:outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Version Tag</label>
          <input
            type="text"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded-md text-xs focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Add Card Form */}
      <form onSubmit={handleAddCard} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
        <h4 className="font-semibold text-white text-sm flex items-center gap-2">
          <Plus className="w-4 h-4 text-blue-400" /> Add Stock Card Widget
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Symbol (e.g. MSFT)"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Company Name"
            value={newCompany}
            onChange={(e) => setNewCompany(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Price ($)"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Change %"
            value={newChange}
            onChange={(e) => setNewChange(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Market Cap ($3.0T)"
            value={newCap}
            onChange={(e) => setNewCap(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500"
          />
          <select
            value={newAction}
            onChange={(e) => setNewAction(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-white px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500"
          >
            <option value="TRIGGER_PUSH_NOTIFICATION">Action: Push Notification</option>
            <option value="SEND_EMAIL">Action: Celery Template Email</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-slate-800 hover:bg-slate-700 text-blue-400 font-bold py-2.5 rounded-lg text-xs transition-colors border border-slate-700 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Card to Schema
        </button>
      </form>

      {/* Active Cards List */}
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-300 text-xs uppercase tracking-wider">Generated Schema Components ({cards.length})</h4>
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {cards.map((c) => (
            <div key={c.id} className="flex justify-between items-center bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs">
              <div>
                <span className="font-bold text-blue-400 mr-2">{c.symbol}</span>
                <span className="text-white">{c.company}</span>
                <span className="text-slate-500 ml-2">${c.price} ({c.changePercent}%)</span>
              </div>
              <button
                onClick={() => handleRemoveCard(c.id)}
                className="text-rose-400 hover:text-rose-300 px-2 py-1 bg-rose-950/50 rounded border border-rose-900"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
