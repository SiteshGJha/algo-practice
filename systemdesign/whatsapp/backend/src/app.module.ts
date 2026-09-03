import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ChatGateway } from './gateway/chat.gateway';
import { RedisPubSubService } from './gateway/redis-pubsub.service';
import { MessagesService } from './modules/messages/messages.service';
import { GroupsService } from './modules/groups/groups.service';
import { MediaService } from './modules/media/media.service';
import { AuthController } from './controllers/auth.controller';
import { GroupsController } from './controllers/groups.controller';
import { MediaController } from './controllers/media.controller';
import { WsExceptionFilter } from './gateway/ws-exception.filter';

@Module({
  imports: [],
  controllers: [
    AuthController,
    GroupsController,
    MediaController,
  ],
  providers: [
    ChatGateway,
    RedisPubSubService,
    MessagesService,
    GroupsService,
    MediaService,
    {
      provide: APP_FILTER,
      useClass: WsExceptionFilter,
    },
  ],
})
export class AppModule {}
