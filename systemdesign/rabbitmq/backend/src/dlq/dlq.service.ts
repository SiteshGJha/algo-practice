import { Injectable, Logger } from '@nestjs/common';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';

@Injectable()
export class DlqService {
  private readonly logger = new Logger(DlqService.name);

  constructor(private rabbitmq: RabbitMQService) {}

  async listMessages() {
    return this.rabbitmq.getMemoryDlq();
  }

  async replayMessage(id: string) {
    const item = this.rabbitmq.removeMemoryDlqItem(id);
    if (!item) {
      return { success: false, message: `Message ${id} not found in DLQ` };
    }

    this.logger.log(`Replaying dead-lettered message ${id} to lane ${item.routingKey}`);
    // Reset attempt counter for replay
    await this.rabbitmq.publish(item.routingKey, item.data, {
      ...item.headers,
      attempt: 1,
      replayedFromDLQ: true,
    });

    return {
      success: true,
      replayedId: id,
      destinationQueue: item.routingKey,
    };
  }

  async purgeMessage(id: string) {
    const item = this.rabbitmq.removeMemoryDlqItem(id);
    return { success: !!item };
  }
}
