'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Sliders, Moon, Clock, ShieldCheck, Check, Save } from 'lucide-react';

interface Props {
  userId: string;
  onUserChange?: (userId: string) => void;
}

export default function PreferencesEditor({ userId, onUserChange }: Props) {
  const [selectedUser, setSelectedUser] = useState(userId || 'u_1293847');
  const [prefs, setPrefs] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fetchPrefs = async (uid: string) => {
    try {
      const p = await api.getPreferences(uid);
      setPrefs(p);
    } catch (err) {
      console.error('Error fetching preferences', err);
    }
  };

  useEffect(() => {
    fetchPrefs(selectedUser);
  }, [selectedUser]);

  const handleSave = async () => {
    if (!prefs) return;
    setSaving(true);
    try {
      await api.updatePreferences(selectedUser, prefs);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err: any) {
      alert(`Failed to save preferences: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!prefs) {
    return <div className="p-6 text-sm text-slate-400">Loading user preferences...</div>;
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            User Preferences & ATC Policy Engine
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure channel opt-ins, quiet-hour suppression, and marketing frequency limits
          </p>
        </div>

        {/* User Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Switch User:</span>
          <select
            value={selectedUser}
            onChange={(e) => {
              setSelectedUser(e.target.value);
              if (onUserChange) onUserChange(e.target.value);
            }}
            className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-cyan-500"
          >
            <option value="u_1293847">u_1293847 (John Doe)</option>
            <option value="u_sarah_99">u_sarah_99 (Sarah Connor)</option>
            <option value="u_alex_42">u_alex_42 (Alex Smith)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 1. Channel Opt-ins */}
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-400" /> Channel Permissions
          </h3>
          <div className="space-y-2.5">
            {[
              { key: 'pushEnabled', label: 'Push Notifications (APNs/FCM)' },
              { key: 'emailEnabled', label: 'Email Notifications (SES)' },
              { key: 'smsEnabled', label: 'SMS Notifications (Twilio)' },
              { key: 'inAppEnabled', label: 'In-App Live Stream' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/60 transition cursor-pointer text-xs"
              >
                <span className="text-slate-300 font-medium">{item.label}</span>
                <input
                  type="checkbox"
                  checked={!!prefs[item.key]}
                  onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                  className="rounded border-slate-700 text-indigo-600 focus:ring-0 w-4 h-4"
                />
              </label>
            ))}
          </div>
        </div>

        {/* 2. Category Opt-ins */}
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400" /> Category Opt-ins
          </h3>
          <div className="space-y-2.5">
            <label className="flex items-center justify-between p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700/60 transition cursor-pointer text-xs">
              <div>
                <div className="text-slate-300 font-medium">Marketing & Promotions</div>
                <div className="text-[10px] text-slate-500">Subject to user opt-out & caps</div>
              </div>
              <input
                type="checkbox"
                checked={!!prefs.marketingEnabled}
                onChange={(e) => setPrefs({ ...prefs, marketingEnabled: e.target.checked })}
                className="rounded border-slate-700 text-cyan-600 focus:ring-0 w-4 h-4"
              />
            </label>

            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40 text-xs border border-slate-700/50">
              <div>
                <div className="text-slate-400 font-medium">Transactional</div>
                <div className="text-[10px] text-slate-500">Receipts, tracking (Always enabled)</div>
              </div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase">Enforced</span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40 text-xs border border-slate-700/50">
              <div>
                <div className="text-slate-400 font-medium">Security & OTP</div>
                <div className="text-[10px] text-slate-500">2FA, password resets (Bypasses quiet hours)</div>
              </div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase">Enforced</span>
            </div>
          </div>
        </div>

        {/* 3. Quiet Hours & Caps */}
        <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Moon className="w-4 h-4 text-purple-400" /> Quiet Hours & Throttles
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Start Time</label>
              <input
                type="time"
                value={prefs.quietHoursStart || '22:00'}
                onChange={(e) => setPrefs({ ...prefs, quietHoursStart: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">End Time</label>
              <input
                type="time"
                value={prefs.quietHoursEnd || '08:00'}
                onChange={(e) => setPrefs({ ...prefs, quietHoursEnd: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">User Timezone</label>
            <select
              value={prefs.timezone || 'Asia/Kolkata'}
              onChange={(e) => setPrefs({ ...prefs, timezone: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-1.5 text-xs text-white"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-[11px] text-slate-400 mb-1">
              <span>Marketing Frequency Cap</span>
              <span className="font-bold text-white">{prefs.frequencyCapMarketing} / day</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              value={prefs.frequencyCapMarketing || 5}
              onChange={(e) =>
                setPrefs({ ...prefs, frequencyCapMarketing: parseInt(e.target.value, 10) })
              }
              className="w-full accent-cyan-500"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {savedSuccess && (
          <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
            <Check className="w-4 h-4" /> Preferences updated successfully
          </span>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition shadow-lg shadow-cyan-600/25"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'Saving...' : 'Save User Preferences'}
        </button>
      </div>
    </div>
  );
}
