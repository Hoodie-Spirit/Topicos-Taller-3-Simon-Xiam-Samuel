import { ObjectType, Field, ID } from '@nestjs/graphql';
import {
  SampleLocal,
  SampleProperty,
  SampleStatus,
} from '../enums/sample.enums';

/**
 * Entidad que representa una muestra geológica o anomalía biológica
 * hallada en un planeta.
 */
@ObjectType()
export class Sample {
  /** Identificador único estructurado con formato S-P-LL-NNNN. */
  @Field(() => ID)
  id!: string;

  /** Título breve de la muestra. */
  @Field()
  title!: string;

  /** Descripción detallada de la muestra. */
  @Field()
  description!: string;

  /** Estado actual de la muestra. */
  @Field(() => SampleStatus)
  status!: SampleStatus;

  /** Propiedades detectadas. */
  @Field(() => [SampleProperty])
  properties!: SampleProperty[];

  /** Fecha de recolección. */
  @Field()
  collectedAt!: Date;

  /** Sector o bioma de exploración. */
  @Field(() => SampleLocal)
  sector!: SampleLocal;
}