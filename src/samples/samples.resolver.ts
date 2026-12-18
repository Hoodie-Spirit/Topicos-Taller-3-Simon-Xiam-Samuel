import { UseInterceptors, UsePipes, ValidationPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { LoggingInterceptor } from '../interceptors/logging.interceptor';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * Resolver GraphQL que expone el CRUD de muestras planetarias.
 */
@Resolver(() => Sample)
@UseInterceptors(LoggingInterceptor)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Lista todas las muestras registradas.
   * @returns Arreglo de muestras planetarias.
   */
  @Query(() => [Sample], { name: 'samples' })
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }

  /**
   * Obtiene una muestra por su identificador único.
   * @param id Identificador de la muestra.
   * @returns La muestra encontrada.
   */
  @Query(() => Sample, { name: 'sample' })
  findOne(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Crea una nueva muestra.
   * @param input Datos validados de la nueva muestra.
   * @returns La muestra creada.
   */
  @Mutation(() => Sample, { name: 'createSample' })
  create(@Args('input') input: CreateSampleInput): Sample {
    return this.samplesService.create(input);
  }

  /**
   * Actualiza parcialmente una muestra existente.
   * @param id Identificador de la muestra a actualizar.
   * @param input Campos a modificar.
   * @returns La muestra actualizada.
   */
  @Mutation(() => Sample, { name: 'updateSample' })
  update(
    @Args('id', { type: () => ID }) id: string,
    @Args('input') input: UpdateSampleInput,
  ): Sample {
    return this.samplesService.update(id, input);
  }

  /**
   * Elimina una muestra existente.
   * @param id Identificador de la muestra a eliminar.
   * @returns `true` si la muestra fue eliminada.
   */
  @Mutation(() => Boolean, { name: 'removeSample' })
  remove(@Args('id', { type: () => ID }) id: string): boolean {
    return this.samplesService.remove(id);
  }
}