import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from './realtime.gateway';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class RealtimeService {
  constructor(
    private prisma: PrismaService,
    private realtimeGateway: RealtimeGateway,
  ) {}

  async deliverInApp(
    userId: string,
    notificationId: string,
    title: string,
    body: string,
    category: string,
    priority: string,
    data: Record<string, any> = {},
  ) {
    const saved = await this.prisma.inAppMessage.create({
      data: {
        id: uuidv4(),
        userId,
        notificationId,
        title,
        body,
        category,
        priority,
        data: JSON.stringify(data),
        read: false,
      },
    });

    // Push live frame over WebSocket if connected
    this.realtimeGateway.sendToUser(userId, 'notification', {
      type: 'in_app',
      id: saved.id,
      notificationId: saved.notificationId,
      title: saved.title,
      body: saved.body,
      category: saved.category,
      priority: saved.priority,
      data,
      at: saved.createdAt,
    });

    return saved;
  }

  async getInbox(userId: string) {
    const rawMessages = await this.prisma.inAppMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const messages = rawMessages.map((m) => ({
      ...m,
      data: m.data ? JSON.parse(m.data) : {},
    }));

    const unreadCount = messages.filter((m) => !m.read).length;
    return { unreadCount, messages };
  }

  async markAsRead(id: string): Promise<boolean> {
    const result = await this.prisma.inAppMessage.update({
      where: { id },
      data: { read: true },
    });
    return !!result;
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.prisma.inAppMessage.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }
}
