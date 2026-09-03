'use client';

import React, { useState, useEffect } from 'react';
import { Search, Mail, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react';

export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap: string;
  volume: string;
  sector: string;
}

const INITIAL_STOCKS: Stock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 185.4, change: 2.15, changePercent: 1.17, marketCap: '$2.85T', volume: '48.2M', sector: 'Technology' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 721.33, change: 24.5, changePercent: 3.51, marketCap: '$1.78T', volume: '62.1M', sector: 'Semiconductors' },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 404.87, change: -1.2, changePercent: -0.3, marketCap: '$3.01T', volume: '22.4M', sector: 'Software' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 174.55, change: 3.1, changePercent: 1.81, marketCap: '$1.81T', volume: '35.8M', sector: 'E-Commerce' },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 198.8, change: -4.3, changePercent: -2.12, marketCap: '$631.5B', volume: '88.3M', sector: 'Automotive' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 147.6, change: 0.85, changePercent: 0.58, marketCap: '$1.84T', volume: '28.1M', sector: 'Technology' },
];

export const StockTable: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSuccessMessage, setEmailSuccessMessage] = useState('');

  // Debouncing search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const filteredStocks = INITIAL_STOCKS.filter((stock) => {
    const matchesQuery =
      stock.symbol.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      stock.name.toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchesSector = sectorFilter === 'ALL' || stock.sector === sectorFilter;
    return matchesQuery && matchesSector;
  });

  const handleSendEmailReport = async () => {
    setIsSendingEmail(true);
    setEmailSuccessMessage('');
    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: 'Valued Investor',
          recipientEmail: 'investor@finportal.com',
          reportTitle: 'Daily Market Intelligence Report',
          featuredStocks: filteredStocks.map((s) => ({
            symbol: s.symbol,
            company: s.name,
            price: s.price,
            changePercent: s.changePercent,
          })),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setEmailSuccessMessage(data.message || 'Report sent successfully!');
      } else {
        alert(data.error || 'Failed to send email.');
      }
    } catch (err) {
      alert('Error connecting to email API endpoint');
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search stock symbol or company name (e.g. NVDA, Apple)..."
            className="w-full bg-slate-950 text-slate-100 pl-10 pr-4 py-2.5 rounded-lg border border-slate-800 focus:outline-none focus:border-blue-500 text-sm"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="bg-slate-950 text-slate-300 px-3 py-2.5 rounded-lg border border-slate-800 text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Sectors</option>
            <option value="Technology">Technology</option>
            <option value="Semiconductors">Semiconductors</option>
            <option value="Software">Software</option>
            <option value="E-Commerce">E-Commerce</option>
            <option value="Automotive">Automotive</option>
          </select>

          <button
            onClick={handleSendEmailReport}
            disabled={isSendingEmail}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg font-medium text-sm transition-colors whitespace-nowrap disabled:opacity-50"
          >
            {isSendingEmail ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Mail className="w-4 h-4" />
            )}
            Send Report Email
          </button>
        </div>
      </div>

      {emailSuccessMessage && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 rounded-lg text-sm flex items-center justify-between">
          <span>{emailSuccessMessage}</span>
          <span className="text-xs bg-emerald-900 px-2 py-1 rounded">Audit Log Created</span>
        </div>
      )}

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto bg-slate-900 rounded-xl border border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-4">Symbol</th>
              <th className="p-4">Company</th>
              <th className="p-4">Sector</th>
              <th className="p-4 text-right">Price</th>
              <th className="p-4 text-right">24h Change</th>
              <th className="p-4 text-right">Market Cap</th>
              <th className="p-4 text-right">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filteredStocks.map((stock) => {
              const isPositive = stock.changePercent >= 0;
              return (
                <tr key={stock.symbol} className="hover:bg-slate-800/50 transition-colors">
                  <td className="p-4 font-bold text-white flex items-center gap-2">
                    <span className="bg-slate-800 px-2 py-1 rounded text-xs text-blue-400">{stock.symbol}</span>
                  </td>
                  <td className="p-4 text-slate-300">{stock.name}</td>
                  <td className="p-4 text-slate-400 text-xs">{stock.sector}</td>
                  <td className="p-4 text-right font-medium text-white">${stock.price.toFixed(2)}</td>
                  <td className={`p-4 text-right font-semibold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                    <div className="flex items-center justify-end gap-1">
                      {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                      {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                    </div>
                  </td>
                  <td className="p-4 text-right text-slate-300">{stock.marketCap}</td>
                  <td className="p-4 text-right text-slate-400">{stock.volume}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile First Card View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {filteredStocks.map((stock) => {
          const isPositive = stock.changePercent >= 0;
          return (
            <div key={stock.symbol} className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="bg-blue-600/20 text-blue-400 text-xs font-bold px-2 py-0.5 rounded">
                    {stock.symbol}
                  </span>
                  <h4 className="font-bold text-white text-base mt-1">{stock.name}</h4>
                  <p className="text-xs text-slate-400">{stock.sector}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-white">${stock.price.toFixed(2)}</p>
                  <p className={`text-xs font-bold flex items-center justify-end ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex justify-between text-xs text-slate-400">
                <span>Cap: <strong className="text-slate-200">{stock.marketCap}</strong></span>
                <span>Vol: <strong className="text-slate-200">{stock.volume}</strong></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
