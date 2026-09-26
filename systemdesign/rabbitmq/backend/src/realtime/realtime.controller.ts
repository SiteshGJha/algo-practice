import { Controller, Get, Post, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { RealtimeService } from './realtime.service';

@ApiTags('In-App Inbox')
@Controller('v1/users')
export class RealtimeController {
  constructor(private readonly realtimeService: RealtimeService) {}

  @Get(':id/inbox')
  @ApiOperation({
    summary: 'Get user in-app notification inbox',
    description: 'Retrieves persistent in-app notifications and unread count for the user.',
  })
  @ApiParam({ name: 'id', description: 'Recipient user ID' })
  @ApiResponse({ status: 200, description: 'Inbox messages with unread count' })
  async getInbox(@Param('id') id: string) {
    return this.realtimeService.getInbox(id);
  }

  @Post(':id/inbox/:msgId/read')
  @ApiOperation({
    summary: 'Mark an in-app message as read',
    description: 'Updates read status for a specific notification message.',
  })
  @ApiParam({ name: 'id', description: 'Recipient user ID' })
  @ApiParam({ name: 'msgId', description: 'In-app message UUID' })
  async markAsRead(@Param('msgId') msgId: string) {
    const success = await this.realtimeService.markAsRead(msgId);
    return { success };
  }

  @Post(':id/inbox/read-all')
  @ApiOperation({
    summary: 'Mark all in-app messages as read',
    description: 'Clears unread badge count for the user.',
  })
  @ApiParam({ name: 'id', description: 'Recipient user ID' })
  async markAllAsRead(@Param('id') id: string) {
    await this.realtimeService.markAllAsRead(id);
    return { success: true };
  }
}
