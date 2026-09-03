import { Injectable, Logger } from '@nestjs/common';
import { ReceiveMessagePayload } from '../../../../shared/types/chat.types';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);
  
  // In-memory fallback / PostgreSQL mock for offline message store
  private offlineStore: Map<string, ReceiveMessagePayload[]> = new Map();

  async saveOfflineMessage(msg: ReceiveMessagePayload): Promise<void> {
    this.logger.log(`Persisting offline message for recipient ${msg.recipientId}`);
    const existing = this.offlineStore.get(msg.recipientId!) || [];
    existing.push(msg);
    this.offlineStore.set(msg.recipientId!, existing);
  }

  async getAndClearOfflineMessages(recipientId: string): Promise<ReceiveMessagePayload[]> {
    const messages = this.offlineStore.get(recipientId) || [];
    this.offlineStore.delete(recipientId);
    return messages;
  }
}
