import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { LoggingInterceptor } from '../interceptors/logging.interceptor';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * Controlador REST que expone el CRUD de muestras planetarias
 * bajo el prefijo `/api/samples`.
 */
@Controller('api/samples')
@UseInterceptors(LoggingInterceptor)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class SamplesController {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Lista todas las muestras registradas.
   * @returns Arreglo de muestras planetarias.
   */
  @Get()
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }

  /**
   * Obtiene una muestra por su identificador único.
   * @param id Identificador de la muestra.
   * @returns La muestra encontrada.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Crea una nueva muestra.
   * @param createSampleInput Datos validados de la nueva muestra.
   * @returns La muestra creada.
   */
  @Post()
  create(@Body() createSampleInput: CreateSampleInput): Sample {
    return this.samplesService.create(createSampleInput);
  }

  /**
   * Actualiza parcialmente una muestra existente.
   * @param id Identificador de la muestra a actualizar.
   * @param updateSampleInput Campos a modificar.
   * @returns La muestra actualizada.
   */
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateSampleInput: UpdateSampleInput,
  ): Sample {
    return this.samplesService.update(id, updateSampleInput);
  }

  /**
   * Elimina una muestra existente.
   * @param id Identificador de la muestra a eliminar.
   * @returns `true` si la muestra fue eliminada.
   */
  @Delete(':id')
  remove(@Param('id') id: string): boolean {
    return this.samplesService.remove(id);
  }
}