import { Module } from '@nestjs/common';
import { LoggingInterceptor } from '../interceptors/logging.interceptor';
import { SamplesController } from './samples.controller';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

@Module({
  providers: [SamplesService, SamplesResolver, LoggingInterceptor],
  controllers: [SamplesController],
})
export class SamplesModule {}