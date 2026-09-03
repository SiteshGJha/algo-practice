import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from '../../database/schemas/order.schema';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
@Processor('order_queue')
export class OrderProcessor extends WorkerHost {
  private readonly logger = new Logger(OrderProcessor.name);

  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectQueue('email_queue') private emailQueue: Queue,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.log(`[BullMQ Worker] Processing order job ID: ${job.id}, payload: ${JSON.stringify(job.data)}`);

    const { orderId, userEmail, totalAmount, items } = job.data;

    // Simulate inventory check & payment processing
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Update Order Status in MongoDB
    await this.orderModel.updateOne(
      { orderId },
      { status: OrderStatus.COMPLETED }
    ).exec();

    this.logger.log(`[BullMQ Worker] Order ${orderId} successfully completed! Enqueuing receipt email...`);

    // Dispatch job to Email Queue
    await this.emailQueue.add('send_receipt_email', {
      orderId,
      userEmail,
      totalAmount,
      itemsCount: items.length,
    });

    return { status: 'SUCCESS', orderId };
  }
}
