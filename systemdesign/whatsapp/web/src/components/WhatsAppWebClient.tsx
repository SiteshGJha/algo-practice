import React, { useState, useEffect } from 'react';
import { useWhatsAppSocket } from '../../../frontend/hooks/useWhatsAppSocket';
import { AckStatus } from '../../../shared/types/chat.types';

interface MessageItem {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  status: AckStatus;
}

export const WhatsAppWebClient: React.FC = () => {
  const [activeUser, setActiveUser] = useState<string>('user-alice');
  const [selectedContact, setSelectedContact] = useState<{ id: string; name: string; isGroup?: boolean }>({
    id: 'user-bob',
    name: 'Bob',
  });
  const [inputText, setInputText] = useState<string>('');
  const [messageFeed, setMessageFeed] = useState<MessageItem[]>([]);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const serverUrl = process.env.NEXT_PUBLIC_GATEWAY_URL || 'http://localhost:3000';

  const { isConnected, messages, sendMessage } = useWhatsAppSocket({
    serverUrl,
    userId: activeUser,
    onMessageReceived: (incoming) => {
      setMessageFeed((prev) => [
        ...prev,
        {
          id: incoming.messageId,
          senderId: incoming.senderId,
          text: incoming.encryptedPayload, // In practice, decrypted locally
          timestamp: incoming.timestamp,
          status: AckStatus.DELIVERED,
        },
      ]);
    },
    onAckReceived: (ack) => {
      setMessageFeed((prev) =>
        prev.map((msg) => (msg.id === ack.messageId ? { ...msg, status: ack.status } : msg)),
      );
    },
  });

  const handleSend = () => {
    if (!inputText.trim()) {
      setErrorBanner('Cannot send an empty message! Please type something.');
      return;
    }

    if (!isConnected) {
      setErrorBanner('Gateway Disconnected: Unable to send message over offline socket!');
      return;
    }

    const messageId = `msg_${Date.now()}`;
    const newMsg: MessageItem = {
      id: messageId,
      senderId: activeUser,
      text: inputText,
      timestamp: Date.now(),
      status: AckStatus.SENT,
    };

    setMessageFeed((prev) => [...prev, newMsg]);

    // Send payload over WebSockets
    if (selectedContact.isGroup) {
      sendMessage('', inputText, selectedContact.id);
    } else {
      sendMessage(selectedContact.id, inputText);
    }

    setInputText('');
    setErrorBanner(null);
  };

  const handleSimulateError = () => {
    setErrorBanner(`[Error Test] Simulated Network Transmission Failure for User ${activeUser}`);
  };

  return (
    <div style={styles.container}>
      {/* 1. Header & Identity Switcher */}
      <header style={styles.header}>
        <div>
          <h2 style={{ margin: 0 }}>WhatsApp Web Client</h2>
          <span style={styles.badge(isConnected)}>
            {isConnected ? '🟢 Gateway Connected' : '🔴 Disconnected'}
          </span>
        </div>
        <div>
          <label style={{ marginRight: 8, fontWeight: 'bold' }}>Active Device User:</label>
          <select value={activeUser} onChange={(e) => setActiveUser(e.target.value)} style={styles.select}>
            <option value="user-alice">Alice (user-alice)</option>
            <option value="user-bob">Bob (user-bob)</option>
            <option value="user-charlie">Charlie (user-charlie)</option>
          </select>
        </div>
      </header>

      {/* 2. Error Alert Notification Banner */}
      {errorBanner && (
        <div style={styles.errorBanner}>
          <span>⚠️ <strong>Error Alert:</strong> {errorBanner}</span>
          <button onClick={() => setErrorBanner(null)} style={styles.closeBtn}>✕</button>
        </div>
      )}

      <div style={styles.mainLayout}>
        {/* 3. Sidebar Contact List */}
        <aside style={styles.sidebar}>
          <h3 style={{ margin: '0 0 12px 0' }}>Chats</h3>
          <div
            style={styles.contactItem(selectedContact.id === 'user-bob')}
            onClick={() => setSelectedContact({ id: 'user-bob', name: 'Bob' })}
          >
            💬 Bob (user-bob)
          </div>
          <div
            style={styles.contactItem(selectedContact.id === 'user-alice')}
            onClick={() => setSelectedContact({ id: 'user-alice', name: 'Alice' })}
          >
            💬 Alice (user-alice)
          </div>
          <div
            style={styles.contactItem(selectedContact.id === 'group-arch-team')}
            onClick={() => setSelectedContact({ id: 'group-arch-team', name: 'Architecture Team', isGroup: true })}
          >
            👥 Architecture Team (Group)
          </div>

          <div style={{ marginTop: 24 }}>
            <button onClick={handleSimulateError} style={styles.errorTriggerBtn}>
              ⚡ Trigger Simulated Error
            </button>
          </div>
        </aside>

        {/* 4. Active Chat Window */}
        <section style={styles.chatWindow}>
          <div style={styles.chatHeader}>
            <strong>{selectedContact.name}</strong>
            <span style={{ fontSize: 12, color: '#666' }}>
              {selectedContact.isGroup ? 'Group Chat (Up to 100 Members)' : 'End-to-End Encrypted'}
            </span>
          </div>

          {/* Messages Feed */}
          <div style={styles.feed}>
            {messageFeed.length === 0 ? (
              <div style={styles.emptyState}>No messages yet. Send a message to start chatting!</div>
            ) : (
              messageFeed.map((msg) => {
                const isMe = msg.senderId === activeUser;
                return (
                  <div key={msg.id} style={styles.bubbleWrapper(isMe)}>
                    <div style={styles.bubble(isMe)}>
                      <div style={{ fontSize: 11, color: isMe ? '#dcf8c6' : '#888', marginBottom: 2 }}>
                        {msg.senderId}
                      </div>
                      <div>{msg.text}</div>
                      <div style={styles.metaInfo}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {isMe && (
                          <span style={styles.checkmark(msg.status)}>
                            {msg.status === AckStatus.SENT && ' ✓'}
                            {msg.status === AckStatus.DELIVERED && ' ✓✓'}
                            {msg.status === AckStatus.READ && ' ✓✓'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Controls */}
          <div style={styles.inputArea}>
            <input
              type="text"
              placeholder={`Message ${selectedContact.name}...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              style={styles.input}
            />
            <button onClick={handleSend} style={styles.sendBtn}>Send</button>
          </div>
        </section>
      </div>
    </div>
  );
};

const styles: Record<string, any> = {
  container: { display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: 'sans-serif', background: '#f0f2f5' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', background: '#075e54', color: '#fff' },
  badge: (connected: boolean) => ({ display: 'inline-block', fontSize: 12, marginTop: 4, padding: '2px 8px', borderRadius: 12, background: connected ? '#128c7e' : '#d32f2f' }),
  select: { padding: '6px 12px', borderRadius: 6, border: 'none', background: '#fff', fontWeight: 'bold' },
  errorBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffebee', color: '#c62828', padding: '10px 20px', borderBottom: '1px solid #ffcdd2' },
  closeBtn: { background: 'none', border: 'none', color: '#c62828', fontSize: 16, cursor: 'pointer' },
  mainLayout: { display: 'flex', flex: 1, overflow: 'hidden' },
  sidebar: { width: 280, background: '#fff', borderRight: '1px solid #e0e0e0', padding: 16 },
  contactItem: (active: boolean) => ({ padding: 12, borderRadius: 8, background: active ? '#e8f5e9' : 'transparent', fontWeight: active ? 'bold' : 'normal', cursor: 'pointer', marginBottom: 6 }),
  errorTriggerBtn: { width: '100%', padding: '10px', background: '#d32f2f', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 'bold' },
  chatWindow: { flex: 1, display: 'flex', flexDirection: 'column', background: '#efeae2' },
  chatHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', background: '#f0f2f5', borderBottom: '1px solid #e0e0e0' },
  feed: { flex: 1, padding: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 },
  emptyState: { textAlign: 'center', color: '#888', marginTop: 40 },
  bubbleWrapper: (isMe: boolean) => ({ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start' }),
  bubble: (isMe: boolean) => ({ maxWidth: '60%', padding: '8px 12px', borderRadius: 8, background: isMe ? '#dcf8c6' : '#fff', boxShadow: '0 1px 1px rgba(0,0,0,0.1)' }),
  metaInfo: { fontSize: 10, color: '#777', textAlign: 'right', marginTop: 4 },
  checkmark: (status: AckStatus) => ({ color: status === AckStatus.READ ? '#34b7f1' : '#777', marginLeft: 4, fontWeight: 'bold' }),
  inputArea: { display: 'flex', padding: 12, background: '#f0f2f5', gap: 10 },
  input: { flex: 1, padding: '10px 16px', borderRadius: 20, border: '1px solid #ccc', outline: 'none' },
  sendBtn: { padding: '10px 20px', background: '#128c7e', color: '#fff', border: 'none', borderRadius: 20, cursor: 'pointer', fontWeight: 'bold' },
};
