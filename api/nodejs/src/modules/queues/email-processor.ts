import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Injectable()
@Processor('email_queue')
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.log(`[BullMQ Email Worker] Dispatching email job ID: ${job.id}, type: ${job.name}`);

    const { userEmail, orderId, totalAmount } = job.data;

    const htmlBody = `
      <html>
        <body style="font-family: sans-serif; background: #0f172a; color: #fff; padding: 20px;">
          <h2>Order Receipt - ${orderId}</h2>
          <p>Thank you for your order, ${userEmail}!</p>
          <p>Grand Total: <strong>$${totalAmount}</strong></p>
        </body>
      </html>
    `;

    // Simulate SMTP email transmission delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    this.logger.log(`[BullMQ Email Worker] HTML Email dispatched to ${userEmail} for Order #${orderId}`);
    return { status: 'DELIVERED', recipient: userEmail };
  }
}
