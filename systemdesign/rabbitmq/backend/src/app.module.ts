import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module';
import { TemplatesModule } from './templates/templates.module';
import { PreferencesModule } from './preferences/preferences.module';
import { RealtimeModule } from './realtime/realtime.module';
import { ProvidersModule } from './providers/providers.module';
import { WorkersModule } from './workers/workers.module';
import { RouterModule } from './router/router.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DlqModule } from './dlq/dlq.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RabbitMQModule,
    TemplatesModule,
    PreferencesModule,
    RealtimeModule,
    ProvidersModule,
    WorkersModule,
    RouterModule,
    NotificationsModule,
    DlqModule,
  ],
})
export class AppModule {}
