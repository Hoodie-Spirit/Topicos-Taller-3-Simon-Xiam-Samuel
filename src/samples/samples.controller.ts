import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

@Controller('api/samples')
export class SamplesController {
  constructor(private readonly samplesService: SamplesService) {}

  @Get()
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Sample {
    return this.samplesService.findOne(id);
  }

  @Post()
  create(@Body() createSampleInput: CreateSampleInput): Sample {
    return this.samplesService.create(createSampleInput);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSampleInput: UpdateSampleInput,
  ): Sample {
    return this.samplesService.update(id, updateSampleInput);
  }

  @Delete(':id')
  remove(@Param('id') id: string): { deleted: boolean } {
    return { deleted: this.samplesService.remove(id) };
  }
}