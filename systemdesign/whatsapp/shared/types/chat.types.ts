export enum MessageType {
  TEXT = 'TEXT',
  MEDIA = 'MEDIA',
  LOCATION = 'LOCATION',
}

export enum AckStatus {
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  READ = 'READ',
}

export interface SendMessagePayload {
  messageId: string;
  recipientId?: string; // Present for 1:1 direct messages
  groupId?: string;     // Present for group chat messages
  encryptedPayload: string; // Base64 E2EE Ciphertext
  messageType: MessageType;
  timestamp: number;
}

export interface ReceiveMessagePayload {
  messageId: string;
  senderId: string;
  recipientId?: string;
  groupId?: string;
  encryptedPayload: string;
  sequenceId: string;
  timestamp: number;
}

export interface MessageAckPayload {
  messageId: string;
  senderId: string;
  status: AckStatus;
  timestamp: number;
}

export interface UserPresencePayload {
  userId: string;
  status: 'ONLINE' | 'OFFLINE';
  lastSeen?: string;
}

export interface RedisSessionValue {
  gatewayNodeId: string;
  socketId: string;
  connectedAt: number;
}
