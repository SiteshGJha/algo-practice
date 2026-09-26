import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RabbitMQService } from './rabbitmq.service';

@ApiTags('RabbitMQ')
@Controller('v1/rabbitmq')
export class RabbitMQController {
  constructor(private readonly rabbitMQService: RabbitMQService) {}

  @Get('status')
  @ApiOperation({
    summary: 'Get RabbitMQ broker & queue depths status',
    description: 'Returns connection health, active mode (Broker vs In-Memory AMQP Engine), queue message counts, and DLQ volume.',
  })
  @ApiResponse({ status: 200, description: 'Queue metrics and connection status' })
  async getStatus() {
    return this.rabbitMQService.getStatus();
  }

  @Get('topology')
  @ApiOperation({
    summary: 'Get AMQP Exchange and queue bindings topology',
    description: 'Returns topic exchanges, priority queue bindings, and dead-letter routing keys.',
  })
  @ApiResponse({ status: 200, description: 'AMQP topology map' })
  async getTopology() {
    return {
      exchange: {
        name: this.rabbitMQService.NOTIFICATION_EXCHANGE,
        type: 'topic',
        durable: true,
      },
      deadLetterExchange: {
        name: this.rabbitMQService.DEAD_LETTER_EXCHANGE,
        type: 'direct',
        durable: true,
      },
      queues: [
        {
          name: this.rabbitMQService.ROUTER_QUEUE,
          routingKey: 'notification.requested',
          purpose: 'Intake and Air Traffic Control Router',
        },
        {
          name: this.rabbitMQService.PUSH_TXN_QUEUE,
          routingKey: 'push.transactional',
          purpose: 'High priority push notifications (OTP, alerts)',
        },
        {
          name: this.rabbitMQService.PUSH_MKT_QUEUE,
          routingKey: 'push.marketing',
          purpose: 'Rate-limited marketing push notifications',
        },
        {
          name: this.rabbitMQService.EMAIL_TXN_QUEUE,
          routingKey: 'email.transactional',
          purpose: 'Transactional emails (receipts, shipping)',
        },
        {
          name: this.rabbitMQService.EMAIL_MKT_QUEUE,
          routingKey: 'email.marketing',
          purpose: 'Marketing newsletter & discount campaigns',
        },
        {
          name: this.rabbitMQService.SMS_TXN_QUEUE,
          routingKey: 'sms.transactional',
          purpose: 'Urgent SMS security codes',
        },
        {
          name: this.rabbitMQService.SMS_MKT_QUEUE,
          routingKey: 'sms.marketing',
          purpose: 'Promotional SMS texts',
        },
        {
          name: this.rabbitMQService.INAPP_QUEUE,
          routingKey: 'inapp',
          purpose: 'Real-time WebSocket & in-app inbox',
        },
        {
          name: this.rabbitMQService.RETRY_QUEUE,
          routingKey: 'x-delay TTL',
          purpose: 'Exponential backoff retry with Dead Letter Exchange return',
        },
        {
          name: this.rabbitMQService.DLQ,
          routingKey: 'notifications.dlq',
          purpose: 'Dead Letter Queue for exhausted or unrecoverable failures',
        },
      ],
    };
  }
}
