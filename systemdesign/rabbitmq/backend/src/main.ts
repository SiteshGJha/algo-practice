import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable CORS for Next.js frontend
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Swagger OpenAPI Documentation Configuration
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Notification System Platform API')
    .setDescription(
      'Distributed multi-channel notification engine implementing the SystemCraft HLD architecture with NestJS, RabbitMQ, and Prisma ORM. Features topic-based fan-out, Air Traffic Control (ATC), quiet-hours deferral, exponential backoff retries, and dead letter queues.',
    )
    .setVersion('1.0.0')
    .addTag('Notifications', 'Send notifications, status lookups, and campaign dispatches')
    .addTag('RabbitMQ', 'AMQP topic exchange, queue depths, topology status')
    .addTag('Users', 'Recipient channel preferences, quiet hours, and device push tokens')
    .addTag('Templates', 'Handlebars message templates and localization')
    .addTag('In-App Inbox', 'Persistent user inboxes and read receipts')
    .addTag('DLQ', 'Dead letter queue inspection, purging, and one-click replay')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document, {
    customSiteTitle: 'Notification System API Docs',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
    },
  });

  const port = process.env.PORT || 3001;
  await app.listen(port);
  logger.log(`🚀 Notification Engine running on: http://localhost:${port}`);
  logger.log(`📚 Swagger OpenAPI Documentation available at: http://localhost:${port}/api`);
  logger.log(`⚡ WebSocket Stream available on: ws://localhost:${port}/stream`);
}
bootstrap();
