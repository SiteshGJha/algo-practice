import { Module } from '@nestjs/common';
import { ChannelWorkersService } from './channel-workers.service';
import { TemplatesModule } from '../templates/templates.module';
import { PreferencesModule } from '../preferences/preferences.module';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
  imports: [TemplatesModule, PreferencesModule, RealtimeModule],
  providers: [ChannelWorkersService],
  exports: [ChannelWorkersService],
})
export class WorkersModule {}
