import { Controller, Get, Post, Delete, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { DlqService } from './dlq.service';

@ApiTags('DLQ')
@Controller('v1/dlq')
export class DlqController {
  constructor(private readonly dlqService: DlqService) {}

  @Get()
  @ApiOperation({
    summary: 'List dead-lettered messages',
    description: 'Retrieves permanently failed or retry-exhausted messages in the Dead Letter Queue.',
  })
  @ApiResponse({ status: 200, description: 'List of dead-lettered messages' })
  async listMessages() {
    return this.dlqService.listMessages();
  }

  @Post(':id/replay')
  @ApiOperation({
    summary: 'Replay dead-lettered message back into RabbitMQ',
    description: 'Re-publishes a dead-lettered notification back to its origin exchange lane.',
  })
  @ApiParam({ name: 'id', description: 'Message ID to replay' })
  @ApiResponse({ status: 200, description: 'Replay outcome' })
  async replay(@Param('id') id: string) {
    return this.dlqService.replayMessage(id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Purge a dead-lettered message',
    description: 'Deletes a message from the Dead Letter Queue.',
  })
  @ApiParam({ name: 'id', description: 'Message ID to purge' })
  async purge(@Param('id') id: string) {
    return this.dlqService.purgeMessage(id);
  }
}
