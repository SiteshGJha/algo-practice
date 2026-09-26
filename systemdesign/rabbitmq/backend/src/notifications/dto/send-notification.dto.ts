import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ChannelType, NotificationCategory, NotificationPriority } from '../../common/types';

export class SendNotificationDto {
  @ApiProperty({
    description: 'Unique recipient user ID',
    example: 'u_1293847',
  })
  userId: string;

  @ApiProperty({
    description: 'Registered template identifier',
    example: 'order_shipped_v1',
  })
  templateId: string;

  @ApiPropertyOptional({
    description: 'List of dispatch channels',
    enum: ChannelType,
    isArray: true,
    example: [ChannelType.PUSH, ChannelType.EMAIL, ChannelType.IN_APP],
  })
  channels?: ChannelType[];

  @ApiPropertyOptional({
    description: 'Category for ATC policy enforcement and quiet hours filtering',
    enum: NotificationCategory,
    default: NotificationCategory.TRANSACTIONAL,
    example: NotificationCategory.TRANSACTIONAL,
  })
  category?: NotificationCategory;

  @ApiPropertyOptional({
    description: 'Priority lane in RabbitMQ',
    enum: NotificationPriority,
    default: NotificationPriority.NORMAL,
    example: NotificationPriority.HIGH,
  })
  priority?: NotificationPriority;

  @ApiPropertyOptional({
    description: 'Deduplication key to suppress identical sends within 24h',
    example: 'order-ORD-9921-shipped',
  })
  dedupKey?: string;

  @ApiPropertyOptional({
    description: 'Variables for template interpolation',
    example: {
      orderId: 'ORD-9921',
      carrier: 'BlueDart Express',
      eta: 'Tomorrow, 3:00 PM',
      trackingUrl: 'https://track.example.com/ORD-9921',
    },
  })
  variables?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Optional deep-link URL for mobile push client navigation',
    example: 'myapp://orders/ORD-9921',
  })
  deeplink?: string;

  @ApiPropertyOptional({
    description: 'Time-based delivery overrides',
    example: { sendAt: null, expireAt: '2026-10-01T00:00:00Z' },
  })
  overrides?: {
    sendAt?: string;
    expireAt?: string;
  };
}

export class NotificationReceiptDto {
  @ApiProperty({ example: 'n_7a3f2e91bc42' })
  notificationId: string;

  @ApiProperty({ example: 'ACCEPTED', enum: ['ACCEPTED', 'SUPPRESSED'] })
  state: string;

  @ApiPropertyOptional({ example: 'Duplicate dedupKey detected within 24h' })
  suppressReason?: string;

  @ApiProperty({ example: '2026-09-16T05:00:00.000Z' })
  createdAt: Date;
}
