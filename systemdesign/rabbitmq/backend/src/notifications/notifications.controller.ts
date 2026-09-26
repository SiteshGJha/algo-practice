import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Headers,
  Query,
  HttpCode,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { SendNotificationDto, NotificationReceiptDto } from './dto/send-notification.dto';

@ApiTags('Notifications')
@Controller('v1')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post('notifications')
  @HttpCode(202)
  @ApiOperation({
    summary: 'Send a notification',
    description:
      'Accepts a notification request, performs idempotency checks, enforces ATC deduplication, persists the record to the outbox, publishes to the RabbitMQ topic exchange, and returns 202 Accepted.',
  })
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description: 'Unique client-supplied UUID for 24h request idempotency',
  })
  @ApiResponse({
    status: 202,
    description: 'Notification accepted or suppressed',
    type: NotificationReceiptDto,
  })
  async send(
    @Body() dto: SendNotificationDto,
    @Headers('Idempotency-Key') idempotencyKey?: string,
  ) {
    return this.notificationsService.sendNotification(dto, idempotencyKey);
  }

  @Get('notifications/:id')
  @ApiOperation({
    summary: 'Get notification by ID with delivery attempt traces',
    description: 'Retrieves notification state and all per-provider delivery attempts, receipts, and errors.',
  })
  @ApiParam({ name: 'id', description: 'Notification ID (e.g. n_7a3f2e91bc42)' })
  @ApiResponse({ status: 200, description: 'Notification details with delivery attempts' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async getById(@Param('id') id: string) {
    const notif = await this.notificationsService.getNotificationWithAttempts(id);
    if (!notif) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }
    return notif;
  }

  @Get('notifications')
  @ApiOperation({
    summary: 'List notifications with optional filters',
    description: 'Returns recent notifications filtered by userId, category, or status.',
  })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter by recipient user ID' })
  @ApiQuery({ name: 'category', required: false, description: 'Filter by category (TRANSACTIONAL, MARKETING, etc.)' })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status (DELIVERED, SUPPRESSED, FAILED, etc.)' })
  @ApiQuery({ name: 'limit', required: false, description: 'Max records to return (default 50)' })
  async list(
    @Query('userId') userId?: string,
    @Query('category') category?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
  ) {
    return this.notificationsService.listNotifications({
      userId,
      category,
      status,
      limit: limit ? parseInt(limit, 10) : 50,
    });
  }

  @Post('campaigns')
  @ApiOperation({
    summary: 'Broadcast campaign to user segment',
    description: 'Dispatches marketing notifications across multiple user IDs.',
  })
  async runCampaign(
    @Body()
    body: {
      name: string;
      templateId: string;
      targetUserIds: string[];
      variables?: Record<string, any>;
    },
  ) {
    return this.notificationsService.runCampaign(body);
  }

  @Get('analytics/metrics')
  @ApiOperation({
    summary: 'Get system analytics & throughput metrics',
    description: 'Returns delivery counts, success rate, channel breakdown, and attempt totals.',
  })
  async getAnalytics() {
    return this.notificationsService.getAnalytics();
  }
}
