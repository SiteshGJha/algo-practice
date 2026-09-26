import { Module, Global } from '@nestjs/common';
import { ProvidersService } from './providers.service';

@Global()
@Module({
  providers: [ProvidersService],
  exports: [ProvidersService],
})
export class ProvidersModule {}
