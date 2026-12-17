import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

@Module({
  providers: [SamplesService, SamplesResolver],
  controllers: [SamplesController],
})
export class SamplesModule {}