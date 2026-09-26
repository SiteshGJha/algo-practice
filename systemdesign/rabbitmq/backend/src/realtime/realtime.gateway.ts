import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(RealtimeGateway.name);

  @WebSocketServer()
  server: Server;

  // Track connected users: userId -> Set of socket IDs
  private connectedUsers = new Map<string, Set<string>>();

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      this.registerUser(userId, client.id);
      this.logger.log(`Client connected: Socket [${client.id}] for User [${userId}]`);
    } else {
      this.logger.log(`Anonymous client connected: Socket [${client.id}]`);
    }
  }

  handleDisconnect(client: Socket) {
    for (const [userId, socketSet] of this.connectedUsers.entries()) {
      if (socketSet.has(client.id)) {
        socketSet.delete(client.id);
        if (socketSet.size === 0) {
          this.connectedUsers.delete(userId);
        }
        this.logger.log(`Client disconnected: Socket [${client.id}] for User [${userId}]`);
        break;
      }
    }
  }

  @SubscribeMessage('register')
  handleRegister(client: Socket, payload: { userId: string }) {
    if (payload?.userId) {
      this.registerUser(payload.userId, client.id);
      client.emit('registered', { userId: payload.userId, status: 'connected' });
    }
  }

  private registerUser(userId: string, socketId: string) {
    const set = this.connectedUsers.get(userId) || new Set<string>();
    set.add(socketId);
    this.connectedUsers.set(userId, set);
  }

  isUserOnline(userId: string): boolean {
    const set = this.connectedUsers.get(userId);
    return !!set && set.size > 0;
  }

  sendToUser(userId: string, event: string, payload: any) {
    const sockets = this.connectedUsers.get(userId);
    if (sockets && sockets.size > 0) {
      for (const socketId of sockets) {
        this.server.to(socketId).emit(event, payload);
      }
      return true;
    }
    return false;
  }

  broadcast(event: string, payload: any) {
    this.server.emit(event, payload);
  }

  getOnlineUserCount(): number {
    return this.connectedUsers.size;
  }
}
