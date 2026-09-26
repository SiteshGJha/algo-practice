import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService, QueueMessage } from '../rabbitmq/rabbitmq.service';
import { ProvidersService } from '../providers/providers.service';
import { TemplatesService } from '../templates/templates.service';
import { RealtimeService } from '../realtime/realtime.service';
import { PreferencesService } from '../preferences/preferences.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationStatus, ChannelType, AttemptStatus } from '../common/types';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ChannelWorkersService implements OnModuleInit {
  private readonly logger = new Logger(ChannelWorkersService.name);
  private readonly MAX_RETRIES = 3;

  constructor(
    private rabbitmq: RabbitMQService,
    private providers: ProvidersService,
    private templates: TemplatesService,
    private realtime: RealtimeService,
    private preferences: PreferencesService,
    private prisma: PrismaService,
  ) {}

  async onModuleInit() {
    this.registerConsumers();
  }

  private registerConsumers() {
    // Push queues (transactional + marketing lanes)
    this.rabbitmq.subscribe(this.rabbitmq.PUSH_TXN_QUEUE, (msg) => this.handlePush(msg));
    this.rabbitmq.subscribe(this.rabbitmq.PUSH_MKT_QUEUE, (msg) => this.handlePush(msg));

    // Email queues
    this.rabbitmq.subscribe(this.rabbitmq.EMAIL_TXN_QUEUE, (msg) => this.handleEmail(msg));
    this.rabbitmq.subscribe(this.rabbitmq.EMAIL_MKT_QUEUE, (msg) => this.handleEmail(msg));

    // SMS queues
    this.rabbitmq.subscribe(this.rabbitmq.SMS_TXN_QUEUE, (msg) => this.handleSms(msg));
    this.rabbitmq.subscribe(this.rabbitmq.SMS_MKT_QUEUE, (msg) => this.handleSms(msg));

    // In-app queue
    this.rabbitmq.subscribe(this.rabbitmq.INAPP_QUEUE, (msg) => this.handleInApp(msg));
  }

  /**
   * Handle Push Notifications
   */
  private async handlePush(msg: QueueMessage) {
    const { notificationId, userId, templateId, variables } = msg.data;
    const attemptNumber = msg.attempts || 1;
    this.logger.log(`[PushWorker] Processing notification ${notificationId} for ${userId} (Attempt #${attemptNumber})`);

    const rendered = await this.templates.render(templateId, variables);
    const devices = await this.preferences.getActiveDevices(userId);
    const token = devices.length > 0 ? devices[0].pushToken : `apns_${userId}_default_token`;

    const simOptions = {
      failWith503: variables?.failWith503 === true || variables?.failPush503 === true,
      failWithInvalidToken: variables?.failWithInvalidToken === true,
    };

    const res = await this.providers.sendPush(
      token,
      { title: rendered.title, body: rendered.body, collapseId: notificationId },
      simOptions,
    );

    await this.recordAttempt(
      notificationId,
      ChannelType.PUSH,
      res.provider,
      res.status as AttemptStatus,
      res.response,
      res.receipt,
      attemptNumber,
      res.success ? undefined : res.response,
    );

    if (res.success) {
      await this.updateNotificationStatus(notificationId, NotificationStatus.DELIVERED);
    } else {
      if (res.isTransient && attemptNumber < this.MAX_RETRIES) {
        const delay = Math.pow(2, attemptNumber) * 1000;
        await this.rabbitmq.retryWithBackoff(msg.routingKey, msg, delay);
      } else {
        if (!res.isTransient) {
          await this.preferences.revokeDeviceToken(token);
        }
        await this.rabbitmq.sendToDLQ(msg, res.response);
        await this.updateNotificationStatus(notificationId, NotificationStatus.FAILED);
      }
    }
  }

  /**
   * Handle Email Notifications
   */
  private async handleEmail(msg: QueueMessage) {
    const { notificationId, userId, templateId, variables } = msg.data;
    const attemptNumber = msg.attempts || 1;
    this.logger.log(`[EmailWorker] Processing notification ${notificationId} for ${userId}`);

    const rendered = await this.templates.render(templateId, variables);
    const email = variables?.email || `${userId.replace(/[^a-zA-Z0-9]/g, '') || 'user'}@example.com`;

    const simOptions = {
      failWith503: variables?.failWith503 === true || variables?.failEmail503 === true,
    };

    const res = await this.providers.sendEmail(
      email,
      rendered.title,
      rendered.html || `<p>${rendered.body}</p>`,
      rendered.body,
      simOptions,
    );

    await this.recordAttempt(
      notificationId,
      ChannelType.EMAIL,
      res.provider,
      res.status as AttemptStatus,
      res.response,
      res.receipt,
      attemptNumber,
      res.success ? undefined : res.response,
    );

    if (res.success) {
      await this.updateNotificationStatus(notificationId, NotificationStatus.DELIVERED);
    } else {
      if (res.isTransient && attemptNumber < this.MAX_RETRIES) {
        const delay = Math.pow(2, attemptNumber) * 1000;
        await this.rabbitmq.retryWithBackoff(msg.routingKey, msg, delay);
      } else {
        await this.rabbitmq.sendToDLQ(msg, res.response);
        await this.updateNotificationStatus(notificationId, NotificationStatus.FAILED);
      }
    }
  }

  /**
   * Handle SMS Notifications
   */
  private async handleSms(msg: QueueMessage) {
    const { notificationId, userId, templateId, variables } = msg.data;
    const attemptNumber = msg.attempts || 1;
    this.logger.log(`[SmsWorker] Processing notification ${notificationId} for ${userId}`);

    const rendered = await this.templates.render(templateId, variables);
    const phone = variables?.phoneNumber || '+15551234567';

    const simOptions = {
      failWith503: variables?.failWith503 === true || variables?.failSms503 === true,
    };

    const res = await this.providers.sendSms(phone, `${rendered.title}: ${rendered.body}`, simOptions);

    await this.recordAttempt(
      notificationId,
      ChannelType.SMS,
      res.provider,
      res.status as AttemptStatus,
      res.response,
      res.receipt,
      attemptNumber,
      res.success ? undefined : res.response,
    );

    if (res.success) {
      await this.updateNotificationStatus(notificationId, NotificationStatus.DELIVERED);
    } else {
      if (res.isTransient && attemptNumber < this.MAX_RETRIES) {
        const delay = Math.pow(2, attemptNumber) * 1000;
        await this.rabbitmq.retryWithBackoff(msg.routingKey, msg, delay);
      } else {
        await this.rabbitmq.sendToDLQ(msg, res.response);
        await this.updateNotificationStatus(notificationId, NotificationStatus.FAILED);
      }
    }
  }

  /**
   * Handle In-App Notifications
   */
  private async handleInApp(msg: QueueMessage) {
    const { notificationId, userId, templateId, variables, category, priority } = msg.data;
    this.logger.log(`[InAppWorker] Processing in-app notification ${notificationId} for ${userId}`);

    const rendered = await this.templates.render(templateId, variables);
    await this.realtime.deliverInApp(
      userId,
      notificationId,
      rendered.title,
      rendered.body,
      category,
      priority,
      variables,
    );

    await this.recordAttempt(
      notificationId,
      ChannelType.IN_APP,
      'WebSocket-Gateway',
      AttemptStatus.DELIVERED,
      'Delivered to In-App Inbox & Live Socket',
      `inapp_${Date.now()}`,
      1,
    );

    await this.updateNotificationStatus(notificationId, NotificationStatus.DELIVERED);
  }

  private async recordAttempt(
    notificationId: string,
    channel: ChannelType,
    provider: string,
    status: AttemptStatus,
    providerResponse: string,
    receipt?: string,
    attemptNumber = 1,
    error?: string,
  ) {
    await this.prisma.deliveryAttempt.create({
      data: {
        id: uuidv4(),
        notificationId,
        channel,
        provider,
        status,
        providerResponse,
        receipt,
        attemptNumber,
        error,
      },
    });
  }

  private async updateNotificationStatus(notificationId: string, status: NotificationStatus) {
    await this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        status,
        deliveredAt: status === NotificationStatus.DELIVERED ? new Date() : undefined,
      },
    });
  }
}
