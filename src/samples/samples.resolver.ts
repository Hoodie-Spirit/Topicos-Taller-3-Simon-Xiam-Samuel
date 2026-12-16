import { Query, Resolver } from '@nestjs/graphql';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  @Query(() => [Sample], { name: 'samples' })
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }
}