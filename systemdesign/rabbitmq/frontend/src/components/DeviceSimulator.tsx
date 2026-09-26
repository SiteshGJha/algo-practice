'use client';

import React, { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { api, WS_BASE } from '@/lib/api';
import {
  Smartphone,
  Mail,
  MessageSquare,
  Bell,
  CheckCircle,
  Wifi,
  Battery,
  Clock,
  Sparkles,
  CheckCheck,
} from 'lucide-react';

interface Props {
  userId: string;
}

export default function DeviceSimulator({ userId }: Props) {
  const [activeTab, setActiveTab] = useState<'push' | 'inapp' | 'email' | 'sms'>('push');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);

  // In-app messages state
  const [inbox, setInbox] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Push notifications state
  const [pushNotifications, setPushNotifications] = useState<any[]>([]);
  const [latestPush, setLatestPush] = useState<any>(null);

  // Emails state
  const [emails, setEmails] = useState<any[]>([]);

  // SMS messages state
  const [smsMessages, setSmsMessages] = useState<any[]>([]);

  // Fetch initial inbox
  const fetchInbox = async () => {
    try {
      const res = await api.getInbox(userId);
      setInbox(res.messages || []);
      setUnreadCount(res.unreadCount || 0);
    } catch (err) {
      console.error('Error loading inbox', err);
    }
  };

  // Poll for latest delivery attempts across channels for this user
  const syncChannelDeliveries = async () => {
    try {
      const notifs = await api.listNotifications({ userId, limit: 10 });
      const newPush: any[] = [];
      const newEmails: any[] = [];
      const newSms: any[] = [];

      for (const n of notifs) {
        if (n.status === 'DELIVERED' || n.status === 'PARTIALLY_DELIVERED') {
          // If notification has variables and template
          const title = n.variables?.title || n.templateId.replace(/_/g, ' ').toUpperCase();
          const body = n.variables?.body || `Notification for ${n.userId}`;

          if (n.channels?.includes('PUSH')) {
            newPush.push({
              id: n.id,
              title: n.variables?.orderId ? `Order #${n.variables.orderId} Shipped!` : title,
              body: n.variables?.carrier ? `Carrier: ${n.variables.carrier}. Track your package.` : body,
              time: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              category: n.category,
            });
          }

          if (n.channels?.includes('EMAIL')) {
            newEmails.push({
              id: n.id,
              subject: n.variables?.orderId ? `Shipping Update for Order #${n.variables.orderId}` : title,
              body: n.variables?.carrier ? `Your shipment is arriving via ${n.variables.carrier}.` : body,
              from: 'SES Mail Gateway <notify@system.io>',
              date: new Date(n.createdAt).toLocaleTimeString(),
            });
          }

          if (n.channels?.includes('SMS')) {
            newSms.push({
              id: n.id,
              sender: 'TWILIO-VERIFY',
              text: n.variables?.otp ? `Your one-time passcode is: ${n.variables.otp}. Valid for 10m.` : body,
              time: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            });
          }
        }
      }

      setPushNotifications(newPush);
      setEmails(newEmails);
      setSmsMessages(newSms);

      if (newPush.length > 0 && !latestPush) {
        setLatestPush(newPush[0]);
      }
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    fetchInbox();
    syncChannelDeliveries();
    const interval = setInterval(() => {
      fetchInbox();
      syncChannelDeliveries();
    }, 4000);

    // Setup Socket.io connection for real-time In-App stream
    const s = io(WS_BASE, {
      query: { userId },
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => {
      setSocketConnected(true);
      s.emit('register', { userId });
    });

    s.on('disconnect', () => {
      setSocketConnected(false);
    });

    s.on('notification', (msg: any) => {
      // Live In-App Push received over WebSocket!
      setInbox((prev) => [msg, ...prev]);
      setUnreadCount((prev) => prev + 1);

      // Trigger temporary push banner animation
      setLatestPush({
        id: msg.id,
        title: msg.title,
        body: msg.body,
        time: 'Just now',
        category: msg.category,
      });

      // Clear banner after 6 seconds
      setTimeout(() => {
        setLatestPush(null);
      }, 6000);
    });

    setSocket(s);

    return () => {
      s.disconnect();
      clearInterval(interval);
    };
  }, [userId]);

  const handleMarkRead = async (msgId: string) => {
    await api.markAsRead(userId, msgId);
    setInbox((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, read: true } : m)),
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleMarkAllRead = async () => {
    await api.markAllAsRead(userId);
    setInbox((prev) => prev.map((m) => ({ ...m, read: true })));
    setUnreadCount(0);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-indigo-400" />
            Live Recipient Device Simulator
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time subscriber for user <code className="text-indigo-300">{userId}</code>
          </p>
        </div>

        {/* Channel Simulator Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('push')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'push'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Push Screen
          </button>
          <button
            onClick={() => setActiveTab('inapp')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition relative ${
              activeTab === 'inapp'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bell className="w-3.5 h-3.5" /> In-App
            {unreadCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-rose-500 text-white text-[10px] font-bold rounded-full">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('email')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'email'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Mail className="w-3.5 h-3.5" /> Email Inbox
          </button>
          <button
            onClick={() => setActiveTab('sms')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'sms'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> SMS Chat
          </button>
        </div>
      </div>

      {/* Simulator Viewport */}
      <div className="flex justify-center">
        {/* 1. Push Mobile Phone Frame */}
        {activeTab === 'push' && (
          <div className="w-full max-w-sm bg-slate-950 border-4 border-slate-800 rounded-[36px] p-4 shadow-2xl relative overflow-hidden min-h-[460px] flex flex-col justify-between">
            {/* Phone Status Bar */}
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-2 pt-1 pb-3">
              <span className="font-semibold text-white">9:41</span>
              {/* Dynamic Island */}
              <div className="w-20 h-4 bg-slate-800 rounded-full mx-auto" />
              <div className="flex items-center gap-1.5 text-slate-300">
                <Wifi className="w-3 h-3" />
                <Battery className="w-3 h-3" />
              </div>
            </div>

            {/* Live Floating Push Notification Banner */}
            {latestPush && (
              <div className="animate-in fade-in slide-in-from-top duration-300 bg-slate-800/95 border border-indigo-500/50 backdrop-blur-md rounded-2xl p-3.5 shadow-xl my-2">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-md bg-indigo-600 flex items-center justify-center text-[9px] font-bold text-white">
                      🔔
                    </span>
                    <span className="text-[11px] font-bold text-slate-200">System Notification</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{latestPush.time}</span>
                </div>
                <div className="text-xs font-bold text-white">{latestPush.title}</div>
                <div className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">{latestPush.body}</div>
              </div>
            )}

            {/* Notification History On Lock Screen */}
            <div className="flex-1 overflow-y-auto space-y-2 mt-2 pr-1">
              <div className="text-[11px] font-semibold text-slate-500 px-1 uppercase tracking-wider">
                Recent Notifications
              </div>
              {pushNotifications.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-600">
                  No push notifications delivered yet. Dispatch from the studio!
                </div>
              ) : (
                pushNotifications.map((p, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-3 hover:border-slate-700 transition"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                      <span className="font-semibold text-indigo-400">APNs / FCM Push</span>
                      <span>{p.time}</span>
                    </div>
                    <div className="text-xs font-bold text-white">{p.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{p.body}</div>
                  </div>
                ))
              )}
            </div>

            {/* Bottom swipe bar */}
            <div className="w-28 h-1 bg-slate-700 rounded-full mx-auto mt-3" />
          </div>
        )}

        {/* 2. In-App Notification Center */}
        {activeTab === 'inapp' && (
          <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-purple-400" />
                <span className="font-bold text-sm text-white">In-App Inbox Center</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full ${
                    socketConnected
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-rose-950 text-rose-300 border border-rose-800'
                  }`}
                >
                  {socketConnected ? 'Live WS Connected' : 'Disconnected'}
                </span>
              </div>
              {inbox.length > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-slate-400 hover:text-indigo-400 flex items-center gap-1 font-medium transition"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[380px] overflow-y-auto space-y-2.5 pr-1">
              {inbox.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-500">
                  Your inbox is empty. Real-time messages will appear here.
                </div>
              ) : (
                inbox.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-xl border transition ${
                      msg.read
                        ? 'bg-slate-900/50 border-slate-800 text-slate-400'
                        : 'bg-slate-900 border-indigo-500/40 text-slate-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase font-bold text-indigo-400">
                        {msg.category || 'Notification'}
                      </span>
                      {!msg.read && (
                        <button
                          onClick={() => handleMarkRead(msg.id)}
                          className="text-[10px] text-indigo-400 hover:underline flex items-center gap-0.5"
                        >
                          <CheckCircle className="w-3 h-3" /> Mark read
                        </button>
                      )}
                    </div>
                    <div className="text-xs font-bold text-white">{msg.title}</div>
                    <div className="text-xs text-slate-300 mt-0.5">{msg.body}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 3. Email Inbox View */}
        {activeTab === 'email' && (
          <div className="w-full max-w-lg bg-slate-950 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
              <span className="font-bold text-sm text-white flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400" /> Webmail Client Simulator
              </span>
              <span className="text-xs text-slate-400">Inbox ({emails.length})</span>
            </div>

            <div className="max-h-[380px] overflow-y-auto space-y-3">
              {emails.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-500">
                  No emails received yet.
                </div>
              ) : (
                emails.map((e, idx) => (
                  <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <span className="font-semibold text-emerald-400">{e.from}</span>
                      <span>{e.date}</span>
                    </div>
                    <div className="text-sm font-bold text-white mb-1.5">{e.subject}</div>
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 text-xs text-slate-300">
                      {e.body}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 4. SMS Phone Chat View */}
        {activeTab === 'sms' && (
          <div className="w-full max-w-sm bg-slate-950 border-4 border-slate-800 rounded-[32px] p-4 shadow-2xl min-h-[440px] flex flex-col justify-between">
            <div className="pb-3 border-b border-slate-800 flex items-center justify-center">
              <div className="text-center">
                <div className="text-xs font-bold text-white">TWILIO-VERIFY</div>
                <div className="text-[10px] text-slate-500">SMS Downstream Gateway</div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 py-4">
              {smsMessages.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-600">
                  No SMS messages received yet.
                </div>
              ) : (
                smsMessages.map((sms, idx) => (
                  <div key={idx} className="flex flex-col items-start max-w-[85%]">
                    <div className="bg-emerald-700 text-white p-3 rounded-2xl rounded-bl-sm text-xs shadow-md">
                      {sms.text}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 ml-1">{sms.time}</span>
                  </div>
                ))
              )}
            </div>

            <div className="w-24 h-1 bg-slate-700 rounded-full mx-auto" />
          </div>
        )}
      </div>
    </div>
  );
}
