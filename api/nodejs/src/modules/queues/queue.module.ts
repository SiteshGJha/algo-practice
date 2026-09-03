import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { MongooseModule } from '@nestjs/mongoose';
import { OrderProcessor } from './order-processor';
import { EmailProcessor } from './email-processor';
import { Order, OrderSchema } from '../../database/schemas/order.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }]),
    BullModule.registerQueue(
      { name: 'order_queue' },
      { name: 'email_queue' }
    ),
  ],
  providers: [OrderProcessor, EmailProcessor],
  exports: [BullModule],
})
export class QueueModule {}
