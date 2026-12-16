import { InputType, Field } from '@nestjs/graphql';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsString,
} from 'class-validator';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

@InputType()
export class CreateSampleInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  title!: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  description!: string;

  @Field(() => SampleStatus)
  @IsEnum(SampleStatus)
  status!: SampleStatus;

  @Field(() => [SampleProperty])
  @IsArray()
  @IsEnum(SampleProperty, { each: true })
  properties!: SampleProperty[];

  @Field()
  @IsDateString()
  collectedAt!: string;

  @Field(() => ExplorationSector)
  @IsEnum(ExplorationSector)
  sector!: ExplorationSector;
}