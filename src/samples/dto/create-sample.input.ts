import { InputType, Field } from '@nestjs/graphql';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsString,
} from 'class-validator';
import {
  SampleLocal,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * DTO de entrada para crear una nueva muestra planetaria.
 */
@InputType()
export class CreateSampleInput {
  /** Título breve de la muestra. */
  @Field()
  @IsString()
  @IsNotEmpty()
  title!: string;

  /** Descripción detallada de la muestra. */
  @Field()
  @IsString()
  @IsNotEmpty()
  description!: string;

  /** Estado actual de la muestra. */
  @Field(() => SampleStatus)
  @IsEnum(SampleStatus)
  status!: SampleStatus;

  /** Propiedades detectadas en la muestra. */
  @Field(() => [SampleProperty])
  @IsArray()
  @IsEnum(SampleProperty, { each: true })
  properties!: SampleProperty[];

  /** Fecha de recolección en formato ISO 8601. */
  @Field()
  @IsDateString()
  collectedAt!: string;

  /** Sector o bioma de exploración. */
  @Field(() => SampleLocal)
  @IsEnum(SampleLocal)
  sector!: SampleLocal;
}