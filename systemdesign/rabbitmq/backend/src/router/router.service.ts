import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService, QueueMessage } from '../rabbitmq/rabbitmq.service';
import { PreferencesService } from '../preferences/preferences.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  NotificationStatus,
  NotificationCategory,
  NotificationPriority,
  ChannelType,
} from '../common/types';

@Injectable()
export class RouterService implements OnModuleInit {
  private readonly logger = new Logger(RouterService.name);

  constructor(
    private rabbitmq: RabbitMQService,
    private preferences: PreferencesService,
    private prisma: PrismaService,
  ) {}

  async onModuleInit() {
    this.rabbitmq.subscribe(this.rabbitmq.ROUTER_QUEUE, (msg) => this.routeNotification(msg));
  }

  async routeNotification(msg: QueueMessage) {
    const { notificationId } = msg.data;
    this.logger.log(`[Router/ATC] Inspecting notification ${notificationId}`);

    const notif = await this.prisma.notification.findUnique({ where: { id: notificationId } });
    if (!notif) {
      this.logger.error(`Notification ${notificationId} not found in database.`);
      return;
    }

    const requestedChannels: ChannelType[] = JSON.parse(notif.channels || '[]');

    // 1. Evaluate Air Traffic Control (ATC)
    const atc = await this.preferences.evaluateATC(
      notif.userId,
      notif.category as NotificationCategory,
      requestedChannels,
    );

    if (!atc.allowed) {
      this.logger.warn(`[Router/ATC] Notification ${notificationId} suppressed: ${atc.reason}`);
      await this.prisma.notification.update({
        where: { id: notificationId },
        data: {
          status: NotificationStatus.SUPPRESSED,
          suppressReason: atc.reason,
        },
      });
      return;
    }

    // 2. Quiet Hours check
    if (atc.inQuietHours) {
      this.logger.log(
        `[Router/ATC] Notification ${notificationId} is within user quiet hours. Deferring delivery until ${atc.scheduledTime}`,
      );
      await this.prisma.notification.update({
        where: { id: notificationId },
        data: {
          suppressReason: `Deferred until quiet hours end (${atc.scheduledTime})`,
        },
      });
    }

    // 3. Fan-out to approved channels
    const targetChannels = atc.activeChannels;
    const isPriority =
      notif.priority === NotificationPriority.HIGH ||
      notif.category === NotificationCategory.SECURITY ||
      notif.category === NotificationCategory.TRANSACTIONAL;

    const parsedVars = notif.variables ? JSON.parse(notif.variables) : {};

    for (const ch of targetChannels) {
      let routingKey = '';

      switch (ch) {
        case ChannelType.PUSH:
          routingKey = isPriority ? 'push.transactional' : 'push.marketing';
          break;
        case ChannelType.EMAIL:
          routingKey = isPriority ? 'email.transactional' : 'email.marketing';
          break;
        case ChannelType.SMS:
          routingKey = isPriority ? 'sms.transactional' : 'sms.marketing';
          break;
        case ChannelType.IN_APP:
          routingKey = 'inapp';
          break;
      }

      if (routingKey) {
        this.logger.log(`[Router/ATC] Fan-out notification ${notificationId} to lane [${routingKey}]`);
        await this.rabbitmq.publish(routingKey, {
          notificationId: notif.id,
          userId: notif.userId,
          templateId: notif.templateId,
          variables: parsedVars,
          category: notif.category,
          priority: notif.priority,
          channel: ch,
          deeplink: notif.deeplink,
        });
      }
    }

    await this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        status: NotificationStatus.DISPATCHED,
        dispatchedAt: new Date(),
      },
    });
  }
}
