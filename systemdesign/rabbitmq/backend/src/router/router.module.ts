import { Module } from '@nestjs/common';
import { RouterService } from './router.service';
import { PreferencesModule } from '../preferences/preferences.module';

@Module({
  imports: [PreferencesModule],
  providers: [RouterService],
  exports: [RouterService],
})
export class RouterModule {}
