import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, Injectable } from '@nestjs/common';
import { RedisPubSubService } from './redis-pubsub.service';
import { MessagesService } from '../modules/messages/messages.service';
import { GroupsService } from '../modules/groups/groups.service';
import {
  SendMessagePayload,
  MessageAckPayload,
  AckStatus,
  ReceiveMessagePayload,
} from '../../../shared/types/chat.types';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/chat',
})
@Injectable()
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private readonly redisPubSub: RedisPubSubService,
    private readonly messagesService: MessagesService,
    private readonly groupsService: GroupsService,
  ) {}

  async afterInit() {
    // Listen for cross-node inter-gateway message events from Redis PubSub
    await this.redisPubSub.subscribeToNodeChannel((_channel, messageStr) => {
      try {
        const payload = JSON.parse(messageStr);
        if (payload.targetSocketId && payload.data) {
          this.server.to(payload.targetSocketId).emit(payload.event, payload.data);
        }
      } catch (err) {
        this.logger.error('Failed to parse cross-node message', err);
      }
    });
  }

  async handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (!userId) {
      this.logger.warn(`Rejected connection attempt without userId: Socket ${client.id}`);
      client.disconnect();
      return;
    }

    client.data.userId = userId;
    this.logger.log(`Client Connected: User ${userId} on Socket ${client.id}`);

    // Register active session & update online presence in Redis
    await this.redisPubSub.registerSession(userId, client.id);
    await this.redisPubSub.updatePresence(userId, 'ONLINE');

    // Trigger offline message catch-up (flush stored offline messages)
    await this.flushOfflineMessages(userId, client);
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data?.userId;
    if (userId) {
      this.logger.log(`Client Disconnected: User ${userId}`);
      await this.redisPubSub.removeSession(userId);
      await this.redisPubSub.updatePresence(userId, 'OFFLINE');
    }
  }

  // --- 1. Client Sends Message (SEND_MSG) ---
  @SubscribeMessage('SEND_MSG')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: SendMessagePayload,
  ) {
    const senderId = client.data.userId;
    const sequenceId = Date.now().toString() + Math.floor(Math.random() * 1000);

    this.logger.log(`Message received from ${senderId} to ${payload.recipientId || 'Group: ' + payload.groupId}`);

    // Handle Group Chat routing (Max 100 members)
    if (payload.groupId) {
      const memberIds = await this.groupsService.getGroupMembers(payload.groupId);
      for (const memberId of memberIds) {
        if (memberId === senderId) continue; // Skip sender

        await this.deliverOrQueueMessage({
          messageId: payload.messageId,
          senderId,
          recipientId: memberId,
          groupId: payload.groupId,
          encryptedPayload: payload.encryptedPayload,
          sequenceId,
          timestamp: payload.timestamp,
        });
      }
    } 
    // Handle 1:1 Direct Message
    else if (payload.recipientId) {
      await this.deliverOrQueueMessage({
        messageId: payload.messageId,
        senderId,
        recipientId: payload.recipientId,
        encryptedPayload: payload.encryptedPayload,
        sequenceId,
        timestamp: payload.timestamp,
      });
    }

    // Return instant ACK to sender (Status: SENT - 1 checkmark)
    client.emit('MSG_ACK', {
      messageId: payload.messageId,
      status: AckStatus.SENT,
      timestamp: Date.now(),
    });
  }

  // --- 2. Client Acknowledges Message Delivery (MSG_ACK) ---
  @SubscribeMessage('MSG_ACK')
  async handleMessageAck(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: MessageAckPayload,
  ) {
    const recipientId = client.data.userId;
    this.logger.log(`Received ACK (${payload.status}) for Msg ${payload.messageId} from ${recipientId}`);

    // Forward ACK to original sender if online
    const senderSession = await this.redisPubSub.getSession(payload.senderId);
    if (senderSession) {
      if (senderSession.gatewayNodeId === this.redisPubSub.nodeId) {
        this.server.to(senderSession.socketId).emit('MSG_ACK_NOTIFICATION', payload);
      } else {
        await this.redisPubSub.publishToNodeChannel(senderSession.gatewayNodeId, {
          event: 'MSG_ACK_NOTIFICATION',
          targetSocketId: senderSession.socketId,
          data: payload,
        });
      }
    }
  }

  // --- Helper: Deliver Online or Queue Offline ---
  private async deliverOrQueueMessage(msg: ReceiveMessagePayload) {
    const recipientSession = await this.redisPubSub.getSession(msg.recipientId!);

    if (recipientSession) {
      // Recipient is online!
      if (recipientSession.gatewayNodeId === this.redisPubSub.nodeId) {
        // Connected to THIS node
        this.server.to(recipientSession.socketId).emit('RECV_MSG', msg);
      } else {
        // Connected to another node -> Publish via Redis
        await this.redisPubSub.publishToNodeChannel(recipientSession.gatewayNodeId, {
          event: 'RECV_MSG',
          targetSocketId: recipientSession.socketId,
          data: msg,
        });
      }
    } else {
      // Recipient is offline -> Save to PostgreSQL offline storage
      await this.messagesService.saveOfflineMessage(msg);
    }
  }

  // --- Helper: Flush Offline Messages on Reconnect ---
  private async flushOfflineMessages(userId: string, client: Socket) {
    const offlineMsgs = await this.messagesService.getAndClearOfflineMessages(userId);
    if (offlineMsgs.length > 0) {
      this.logger.log(`Flushing ${offlineMsgs.length} offline messages to user ${userId}`);
      for (const msg of offlineMsgs) {
        client.emit('RECV_MSG', msg);
      }
    }
  }
}
