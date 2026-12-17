import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleInput } from './create-sample.input';

@InputType()
export class UpdateSampleInput extends PartialType(CreateSampleInput) {}