import { Injectable, Logger } from '@nestjs/common';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  NotificationStatus,
  NotificationCategory,
  NotificationPriority,
  ChannelType,
} from '../common/types';
import { v4 as uuidv4 } from 'uuid';

export interface SendNotificationDto {
  userId: string;
  templateId: string;
  variables?: Record<string, any>;
  channels?: ChannelType[];
  category?: NotificationCategory;
  priority?: NotificationPriority;
  dedupKey?: string;
  deeplink?: string;
  overrides?: {
    sendAt?: string;
    expireAt?: string;
  };
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private idempotencyCache = new Map<string, { notificationId: string; state: string; createdAt: Date }>();

  constructor(
    private prisma: PrismaService,
    private rabbitmq: RabbitMQService,
  ) {}

  async sendNotification(dto: SendNotificationDto, idempotencyKey?: string) {
    // 1. Check Idempotency Key header
    if (idempotencyKey && this.idempotencyCache.has(idempotencyKey)) {
      this.logger.log(`Idempotent request hit for key: ${idempotencyKey}`);
      return this.idempotencyCache.get(idempotencyKey);
    }

    const notificationId = `n_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
    const category = dto.category || NotificationCategory.TRANSACTIONAL;
    const priority = dto.priority || NotificationPriority.NORMAL;
    const channels = dto.channels && dto.channels.length > 0
      ? dto.channels
      : [ChannelType.IN_APP, ChannelType.PUSH];

    // 2. Check Deduplication Key (Air Traffic Control)
    if (dto.dedupKey) {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const existing = await this.prisma.notification.findFirst({
        where: {
          dedupKey: dto.dedupKey,
          createdAt: { gte: oneDayAgo },
        },
      });

      if (existing) {
        this.logger.warn(`Duplicate dedupKey detected: "${dto.dedupKey}". Suppressing send.`);
        const suppressed = await this.prisma.notification.create({
          data: {
            id: notificationId,
            userId: dto.userId,
            templateId: dto.templateId,
            channels: JSON.stringify(channels),
            category,
            priority,
            dedupKey: dto.dedupKey,
            variables: JSON.stringify(dto.variables || {}),
            deeplink: dto.deeplink,
            status: NotificationStatus.SUPPRESSED,
            suppressReason: `Duplicate dedupKey "${dto.dedupKey}" within 24h`,
          },
        });

        return {
          notificationId,
          state: 'SUPPRESSED',
          suppressReason: suppressed.suppressReason,
          createdAt: suppressed.createdAt,
        };
      }
    }

    // 3. Persist before publish (Outbox Pattern)
    const saved = await this.prisma.notification.create({
      data: {
        id: notificationId,
        userId: dto.userId,
        templateId: dto.templateId,
        channels: JSON.stringify(channels),
        category,
        priority,
        dedupKey: dto.dedupKey,
        variables: JSON.stringify(dto.variables || {}),
        deeplink: dto.deeplink,
        status: NotificationStatus.ACCEPTED,
      },
    });

    // 4. Publish to RabbitMQ Exchange with routing key: notification.requested
    await this.rabbitmq.publish(
      'notification.requested',
      { notificationId: saved.id },
      { priority, category },
    );

    const receipt = {
      notificationId: saved.id,
      state: saved.status,
      createdAt: saved.createdAt,
    };

    if (idempotencyKey) {
      this.idempotencyCache.set(idempotencyKey, receipt);
    }

    return receipt;
  }

  async getNotificationWithAttempts(id: string) {
    const notif = await this.prisma.notification.findUnique({ where: { id } });
    if (!notif) return null;

    const attempts = await this.prisma.deliveryAttempt.findMany({
      where: { notificationId: id },
      orderBy: { createdAt: 'asc' },
    });

    return {
      ...notif,
      channels: notif.channels ? JSON.parse(notif.channels) : [],
      variables: notif.variables ? JSON.parse(notif.variables) : {},
      attempts,
    };
  }

  async listNotifications(filters: { userId?: string; category?: string; status?: string; limit?: number }) {
    const where: any = {};
    if (filters.userId) where.userId = filters.userId;
    if (filters.category) where.category = filters.category;
    if (filters.status) where.status = filters.status;

    const notifs = await this.prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters.limit || 50,
    });

    return notifs.map((n) => ({
      ...n,
      channels: n.channels ? JSON.parse(n.channels) : [],
      variables: n.variables ? JSON.parse(n.variables) : {},
    }));
  }

  async runCampaign(campaignData: {
    name: string;
    templateId: string;
    targetUserIds: string[];
    variables?: Record<string, any>;
    channels?: ChannelType[];
  }) {
    const results = [];
    for (const userId of campaignData.targetUserIds) {
      const res = await this.sendNotification({
        userId,
        templateId: campaignData.templateId,
        channels: campaignData.channels || [ChannelType.PUSH, ChannelType.IN_APP],
        category: NotificationCategory.MARKETING,
        priority: NotificationPriority.LOW,
        variables: { ...campaignData.variables, campaignName: campaignData.name },
      });
      results.push(res);
    }
    return {
      campaign: campaignData.name,
      dispatchedCount: results.length,
      receipts: results,
    };
  }

  async getAnalytics() {
    const total = await this.prisma.notification.count();
    const delivered = await this.prisma.notification.count({ where: { status: NotificationStatus.DELIVERED } });
    const suppressed = await this.prisma.notification.count({ where: { status: NotificationStatus.SUPPRESSED } });
    const failed = await this.prisma.notification.count({ where: { status: NotificationStatus.FAILED } });
    const pending = await this.prisma.notification.count({ where: { status: NotificationStatus.ACCEPTED } });

    const totalAttempts = await this.prisma.deliveryAttempt.count();
    const attempts = await this.prisma.deliveryAttempt.findMany({ take: 200 });

    const channelStats: Record<string, number> = { PUSH: 0, EMAIL: 0, SMS: 0, IN_APP: 0 };
    for (const a of attempts) {
      channelStats[a.channel] = (channelStats[a.channel] || 0) + 1;
    }

    return {
      total,
      delivered,
      suppressed,
      failed,
      pending,
      successRate: total > 0 ? Math.round((delivered / total) * 100) : 100,
      totalAttempts,
      channelStats,
    };
  }
}
