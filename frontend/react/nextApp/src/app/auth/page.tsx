'use client';

import React, { useState } from 'react';
import { addAuditLog } from '@/lib/auditLogger';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setMessage('Please enter all required fields.');
      return;
    }

    setMessage(`Successfully authenticated as ${email}`);
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl space-y-6">
        <div className="flex border-b border-slate-800 text-center">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors ${
              mode === 'login'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors ${
              mode === 'register'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Register Account
          </button>
        </div>

        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">
            {mode === 'login' ? 'Investor Access' : 'Create Investor Profile'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Mobile-first secure authentication portal
          </p>
        </div>

        {message && (
          <div className="p-3 bg-blue-950/80 border border-blue-500/50 text-blue-300 rounded-lg text-sm text-center">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs text-slate-400 mb-1 font-medium">Full Legal Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sarah Jenkins"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-400 mb-1 font-medium">Corporate / Personal Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="trader@fintech.com"
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1 font-medium">Secure Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-lg text-sm transition-colors mt-2"
          >
            {mode === 'login' ? 'Sign In to Dashboard' : 'Register Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
