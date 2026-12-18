import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleInput } from './create-sample.input';

/**
 * DTO de entrada para actualizar parcialmente una muestra planetaria.
 * Hereda todas las validaciones de {@link CreateSampleInput} como opcionales.
 */
@InputType()
export class UpdateSampleInput extends PartialType(CreateSampleInput) {}