import { ObjectType, Field, ID } from '@nestjs/graphql';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

@ObjectType()
export class Sample {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  description!: string;

  @Field(() => SampleStatus)
  status!: SampleStatus;

  @Field(() => [SampleProperty])
  properties!: SampleProperty[];

  @Field()
  collectedAt!: Date;

  @Field(() => ExplorationSector)
  sector!: ExplorationSector;
}