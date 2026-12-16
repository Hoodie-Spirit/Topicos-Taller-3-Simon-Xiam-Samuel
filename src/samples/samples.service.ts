import { Injectable } from '@nestjs/common';
import { Sample } from './entities/sample.entity';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';

@Injectable()
export class SamplesService {
  private samples: Sample[] = [];

  findAll(): Sample[] {
    return this.samples;
  }

  findOne(id: string): Sample {
    // TODO: buscar por id o lanzar NotFoundException
    throw new Error(`Method not implemented for id: ${id}`);
  }

  create(createSampleInput: CreateSampleInput): Sample {
    // TODO: crear muestra con crypto.randomUUID(), agregarla y retornarla
    throw new Error(`Method not implemented: ${createSampleInput.title}`);
  }

  update(id: string, updateSampleInput: UpdateSampleInput): Sample {
    // TODO: buscar, actualizar campos y retornar
    throw new Error(`Method not implemented for id: ${id}`);
  }

  remove(id: string): boolean {
    // TODO: eliminar por id y retornar true
    throw new Error(`Method not implemented for id: ${id}`);
  }
}