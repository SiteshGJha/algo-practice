'use client';

import React, { useState } from 'react';
import PipelineVisualizer from '@/components/PipelineVisualizer';
import NotificationStudio from '@/components/NotificationStudio';
import DeviceSimulator from '@/components/DeviceSimulator';
import PreferencesEditor from '@/components/PreferencesEditor';
import TraceInspector from '@/components/TraceInspector';
import DlqConsole from '@/components/DlqConsole';
import {
  Activity,
  Send,
  Smartphone,
  Sliders,
  Search,
  AlertOctagon,
  ExternalLink,
  Layers,
  FileText,
} from 'lucide-react';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<
    'pipeline' | 'studio' | 'device' | 'preferences' | 'traces' | 'dlq'
  >('pipeline');
  const [activeUserId, setActiveUserId] = useState('u_1293847');

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white tracking-tight">
                  Notification Platform
                </h1>
                <span className="px-2 py-0.5 rounded-md bg-indigo-950 text-indigo-300 text-[10px] font-bold border border-indigo-800 uppercase tracking-wider">
                  RabbitMQ + NestJS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Distributed multi-channel notification engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="http://localhost:3001/api"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 transition"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              Swagger API Docs
            </a>

            <a
              href="https://systemcraft.in/hld/NotificationSystem/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              SystemCraft HLD
            </a>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-800 text-xs text-slate-400">
              <span>Active User:</span>
              <span className="font-mono text-cyan-300 font-bold bg-slate-900 px-2 py-1 rounded border border-slate-800">
                {activeUserId}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto space-x-1 py-1.5 border-t border-slate-800/60 scrollbar-none">
          {[
            { id: 'pipeline', label: 'Architecture & RabbitMQ', icon: Activity },
            { id: 'studio', label: 'Dispatch Studio', icon: Send },
            { id: 'device', label: 'Device Simulator', icon: Smartphone },
            { id: 'preferences', label: 'User Preferences & ATC', icon: Sliders },
            { id: 'traces', label: 'Audit Traces', icon: Search },
            { id: 'dlq', label: 'DLQ Reconciler', icon: AlertOctagon },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'pipeline' && <PipelineVisualizer />}

        {activeTab === 'studio' && (
          <NotificationStudio
            activeUserId={activeUserId}
            onSent={() => {
              // Optionally switch to device or trace
            }}
          />
        )}

        {activeTab === 'device' && <DeviceSimulator userId={activeUserId} />}

        {activeTab === 'preferences' && (
          <PreferencesEditor
            userId={activeUserId}
            onUserChange={(uid) => setActiveUserId(uid)}
          />
        )}

        {activeTab === 'traces' && <TraceInspector />}

        {activeTab === 'dlq' && <DlqConsole />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500">
        Built with NestJS, Next.js, and RabbitMQ based on{' '}
        <a
          href="https://systemcraft.in/hld/NotificationSystem/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-400 hover:underline"
        >
          SystemCraft Notification System HLD
        </a>
      </footer>
    </div>
  );
}
