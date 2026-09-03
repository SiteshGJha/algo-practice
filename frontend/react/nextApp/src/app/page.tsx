import React from 'react';
import Link from 'next/link';
import { TrendingUp, ShieldCheck, Mail, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-8 py-4">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-900/60 to-slate-900 p-8 sm:p-12 rounded-2xl border border-blue-800/40 space-y-4">
        <span className="bg-blue-500/20 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full border border-blue-500/30">
          Next.js Server-Side Rendering (SSR)
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">
          Financial Market Portal & Audit Logging Suite
        </h1>
        <p className="text-slate-300 max-w-2xl text-base sm:text-lg">
          Track real-time stocks, search equities with debouncing, generate HTML email digests with server templates, and inspect system audit logs in a mobile-first responsive layout.
        </p>

        <div className="flex flex-wrap gap-4 pt-2">
          <Link
            href="/stocks"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-6 py-3 rounded-lg transition-colors"
          >
            Explore Stocks & Search <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/audit-logs"
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-6 py-3 rounded-lg border border-slate-700 transition-colors"
          >
            View Security Audit Logs
          </Link>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-3">
          <div className="p-3 bg-blue-600/20 text-blue-400 w-fit rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">Stock Dashboard</h3>
          <p className="text-slate-400 text-sm">
            Search stocks with debouncing, view live metrics, and switch between mobile cards and desktop grid tables.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-3">
          <div className="p-3 bg-emerald-600/20 text-emerald-400 w-fit rounded-lg">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">Email Digest Templates</h3>
          <p className="text-slate-400 text-sm">
            Server API route generates customized HTML emails featuring curated stocks for instant investor notification.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-3">
          <div className="p-3 bg-purple-600/20 text-purple-400 w-fit rounded-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">Audit Log Security</h3>
          <p className="text-slate-400 text-sm">
            Automatic tracking of user authentication, search queries, and email actions with IP addresses and status codes.
          </p>
        </div>
      </div>
    </div>
  );
}
