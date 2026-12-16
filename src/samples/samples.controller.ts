import { Controller, Get } from '@nestjs/common';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

@Controller('api/samples')
export class SamplesController {
  constructor(private readonly samplesService: SamplesService) {}

  @Get()
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }
}