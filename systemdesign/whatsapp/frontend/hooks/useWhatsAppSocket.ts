import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  SendMessagePayload,
  ReceiveMessagePayload,
  MessageAckPayload,
  AckStatus,
  MessageType,
} from '../../shared/types/chat.types';

interface UseWhatsAppSocketOptions {
  serverUrl: string;
  userId: string;
  onMessageReceived?: (msg: ReceiveMessagePayload) => void;
  onAckReceived?: (ack: MessageAckPayload) => void;
}

export const useWhatsAppSocket = ({
  serverUrl,
  userId,
  onMessageReceived,
  onAckReceived,
}: UseWhatsAppSocketOptions) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [messages, setMessages] = useState<ReceiveMessagePayload[]>([]);

  // Keep references to callback props to avoid tearing down socket connection when inline functions change on re-render
  const onMessageReceivedRef = useRef(onMessageReceived);
  const onAckReceivedRef = useRef(onAckReceived);

  useEffect(() => {
    onMessageReceivedRef.current = onMessageReceived;
    onAckReceivedRef.current = onAckReceived;
  }, [onMessageReceived, onAckReceived]);

  useEffect(() => {
    if (!userId) return;

    // Connect to NestJS WebSocket Gateway namespace /chat
    const socket = io(`${serverUrl}/chat`, {
      query: { userId },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log(`[WS] Connected to WhatsApp Gateway with Socket ID: ${socket.id}`);
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('[WS] Disconnected from WhatsApp Gateway');
      setIsConnected(false);
    });

    // Listen for incoming messages
    socket.on('RECV_MSG', (msg: ReceiveMessagePayload) => {
      console.log('[WS] Received Message:', msg);
      setMessages((prev) => [...prev, msg]);
      onMessageReceivedRef.current?.(msg);

      // Automatically send ACK to Gateway (DELIVERED status)
      socket.emit('MSG_ACK', {
        messageId: msg.messageId,
        senderId: msg.senderId,
        status: AckStatus.DELIVERED,
        timestamp: Date.now(),
      });
    });

    // Listen for ACK status notifications (1 checkmark -> 2 checkmarks -> 2 blue checkmarks)
    socket.on('MSG_ACK_NOTIFICATION', (ack: MessageAckPayload) => {
      console.log('[WS] Received ACK Notification:', ack);
      onAckReceivedRef.current?.(ack);
    });

    return () => {
      socket.disconnect();
    };
  }, [serverUrl, userId]);

  const sendMessage = useCallback(
    (recipientId: string, encryptedPayload: string, groupId?: string) => {
      if (!socketRef.current || !isConnected) {
        console.error('[WS] Cannot send message: Socket is not connected');
        return;
      }

      const payload: SendMessagePayload = {
        messageId: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        recipientId: groupId ? undefined : recipientId,
        groupId: groupId || undefined,
        encryptedPayload,
        messageType: MessageType.TEXT,
        timestamp: Date.now(),
      };

      socketRef.current.emit('SEND_MSG', payload);
    },
    [isConnected],
  );

  return {
    isConnected,
    messages,
    sendMessage,
  };
};
