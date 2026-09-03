import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Security Headers
  app.use(helmet());

  // CORS Configuration trusting Microfrontend ports (3000 Container, 3001 Auth, 3002 Products, 3003 Cart)
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3003',
      'http://127.0.0.1:3000',
    ],
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });

  // Global API Prefix
  app.setGlobalPrefix('api');

  // Input Validation & DTO Sanitization
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  // Swagger OpenAPI Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Microfrontend E-Commerce NestJS Backend API')
    .setDescription('Scalable NestJS, MongoDB, BullMQ, and Redis API powering Auth, Catalog & Compare, Cart, and Async Queue Orders.')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 4000;
  await app.listen(port);

  logger.log(`🚀 NestJS Backend API running on: http://localhost:${port}/api`);
  logger.log(`📚 Swagger OpenAPI documentation available at: http://localhost:${port}/api/docs`);
  logger.log(`🏥 Health Check endpoint available at: http://localhost:${port}/api/health`);
}

bootstrap();
