import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useWhatsAppSocket } from '../../frontend/hooks/useWhatsAppSocket';
import { AckStatus, MessageType } from '../../shared/types/chat.types';

interface MessageBubble {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
  status: AckStatus;
}

export const WhatsAppMobileChat: React.FC<{ userId?: string; gatewayUrl?: string }> = ({
  userId = 'user-bob',
  gatewayUrl = 'http://10.0.2.2:3000', // Standard Android emulator localhost fallback
}) => {
  const [recipientId] = useState<string>('user-alice');
  const [inputText, setInputText] = useState<string>('');
  const [messages, setMessages] = useState<MessageBubble[]>([]);
  const [mobileToast, setMobileToast] = useState<string | null>(null);

  const { isConnected, sendMessage } = useWhatsAppSocket({
    serverUrl: gatewayUrl,
    userId,
    onMessageReceived: (incoming) => {
      setMessages((prev) => [
        ...prev,
        {
          id: incoming.messageId,
          senderId: incoming.senderId,
          text: incoming.encryptedPayload,
          timestamp: incoming.timestamp,
          status: AckStatus.DELIVERED,
        },
      ]);
    },
    onAckReceived: (ack) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === ack.messageId ? { ...m, status: ack.status } : m)),
      );
    },
  });

  const handleSend = () => {
    if (!inputText.trim()) {
      showToast('⚠️ Cannot send empty message on Mobile!');
      return;
    }

    if (!isConnected) {
      showToast('❌ Mobile Gateway Disconnected!');
      return;
    }

    const msgId = `msg_mob_${Date.now()}`;
    const newMsg: MessageBubble = {
      id: msgId,
      senderId: userId,
      text: inputText,
      timestamp: Date.now(),
      status: AckStatus.SENT,
    };

    setMessages((prev) => [...prev, newMsg]);
    sendMessage(recipientId, inputText);
    setInputText('');
  };

  const showToast = (msg: string) => {
    setMobileToast(msg);
    setTimeout(() => setMobileToast(null), 3000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#075e54" />

      {/* Mobile Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>WhatsApp Mobile App</Text>
          <Text style={styles.headerSub}>User: {userId}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: isConnected ? '#128c7e' : '#d32f2f' }]}>
          <Text style={styles.badgeText}>{isConnected ? 'CONNECTED' : 'OFFLINE'}</Text>
        </View>
      </View>

      {/* Error Toast Notification Popup */}
      {mobileToast && (
        <View style={styles.toastContainer}>
          <Text style={styles.toastText}>{mobileToast}</Text>
        </View>
      )}

      {/* Native Messages List */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const isMe = item.senderId === userId;
          return (
            <View style={[styles.bubbleWrapper, isMe ? styles.alignRight : styles.alignLeft]}>
              <View style={[styles.bubble, isMe ? styles.myBubble : styles.theirBubble]}>
                <Text style={styles.senderLabel}>{item.senderId}</Text>
                <Text style={styles.messageText}>{item.text}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.timeText}>
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  {isMe && (
                    <Text style={styles.checkText}>
                      {item.status === AckStatus.SENT && ' ✓'}
                      {item.status === AckStatus.DELIVERED && ' ✓✓'}
                      {item.status === AckStatus.READ && ' ✓✓'}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          );
        }}
      />

      {/* Input Bar */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder={`Message ${recipientId}...`}
          value={inputText}
          onChangeText={setInputText}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#efeae2' },
  header: {
    padding: 14,
    backgroundColor: '#075e54',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  headerSub: { color: '#dcf8c6', fontSize: 12 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  toastContainer: { backgroundColor: '#c62828', padding: 10, alignItems: 'center' },
  toastText: { color: '#fff', fontWeight: 'bold' },
  listContent: { padding: 12 },
  bubbleWrapper: { marginVertical: 4 },
  alignRight: { alignItems: 'flex-end' },
  alignLeft: { alignItems: 'flex-start' },
  bubble: { maxWidth: '80%', padding: 10, borderRadius: 10 },
  myBubble: { backgroundColor: '#dcf8c6' },
  theirBubble: { backgroundColor: '#ffffff' },
  senderLabel: { fontSize: 10, color: '#777', marginBottom: 2 },
  messageText: { fontSize: 15, color: '#111' },
  metaRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: 4 },
  timeText: { fontSize: 10, color: '#777' },
  checkText: { fontSize: 11, color: '#128c7e', marginLeft: 4, fontWeight: 'bold' },
  inputContainer: { flexDirection: 'row', padding: 8, backgroundColor: '#fff', alignItems: 'center' },
  textInput: { flex: 1, backgroundColor: '#f0f0f0', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, marginRight: 8 },
  sendButton: { backgroundColor: '#128c7e', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10 },
  sendText: { color: '#fff', fontWeight: 'bold' },
});
