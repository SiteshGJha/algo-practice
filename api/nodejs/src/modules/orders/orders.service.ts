import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Order, OrderDocument, OrderStatus } from '../../database/schemas/order.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectQueue('order_queue') private orderQueue: Queue,
  ) {}

  async checkout(userEmail: string, items: Array<{ productId: string; name: string; price: number; quantity: number }>) {
    if (!items || items.length === 0) {
      throw new BadRequestException('Cannot checkout with an empty items array');
    }

    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const orderId = `ORD-${Date.now()}`;

    // Create Order in MongoDB with PENDING status
    const order = new this.orderModel({
      orderId,
      userEmail,
      items,
      totalAmount,
      status: OrderStatus.PENDING,
    });

    await order.save();

    // Push async job to BullMQ Queue for high-throughput background processing
    await this.orderQueue.add('process_order', {
      orderId,
      userEmail,
      items,
      totalAmount,
    });

    return {
      statusCode: 202,
      message: 'Order accepted for asynchronous processing',
      orderId,
      totalAmount,
      status: OrderStatus.PENDING,
    };
  }

  async getOrdersByUser(userEmail: string) {
    return this.orderModel.find({ userEmail }).exec();
  }
}
