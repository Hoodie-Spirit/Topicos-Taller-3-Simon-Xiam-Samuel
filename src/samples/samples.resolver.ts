import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  @Query(() => [Sample], { name: 'samples' })
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }

  @Query(() => Sample, { name: 'sample' })
  findOne(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  @Mutation(() => Sample, { name: 'createSample' })
  createSample(
    @Args('createSampleInput') createSampleInput: CreateSampleInput,
  ): Sample {
    return this.samplesService.create(createSampleInput);
  }

  @Mutation(() => Sample, { name: 'updateSample' })
  updateSample(
    @Args('id', { type: () => ID }) id: string,
    @Args('updateSampleInput') updateSampleInput: UpdateSampleInput,
  ): Sample {
    return this.samplesService.update(id, updateSampleInput);
  }

  @Mutation(() => Boolean, { name: 'removeSample' })
  removeSample(@Args('id', { type: () => ID }) id: string): boolean {
    return this.samplesService.remove(id);
  }
}