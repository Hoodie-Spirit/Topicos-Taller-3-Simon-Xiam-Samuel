import * as crypto from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './entities/sample.entity';
import {
  ExplorationSector,
  SampleProperty,
  SampleStatus,
} from './enums/sample.enums';

@Injectable()
export class SamplesService {
  private readonly samples: Sample[] = [
    {
      id: crypto.randomUUID(),
      title: 'Basalto Ferromagnético CN-01',
      description:
        'Fragmento basáltico con inclusiones metálicas de alta densidad recolectado en el borde norte del cráter.',
      status: SampleStatus.CATALOGED,
      properties: [SampleProperty.CRYSTALLINE, SampleProperty.RADIOACTIVE],
      collectedAt: new Date('2026-03-10T14:25:00.000Z'),
      sector: ExplorationSector.CRATER_NORTE,
    },
    {
      id: crypto.randomUUID(),
      title: 'Sedimento Microbiano SA-07',
      description:
        'Núcleo de regolito húmedo con trazas de compuestos carbonáceos extraído a 12 metros de profundidad.',
      status: SampleStatus.SCANNING,
      properties: [SampleProperty.ORGANIC],
      collectedAt: new Date('2026-03-14T09:10:00.000Z'),
      sector: ExplorationSector.SUBSUELO_ALPHA,
    },
    {
      id: crypto.randomUUID(),
      title: 'Hielo Volátil de Metano ZA-12',
      description:
        'Muestra criogénica presurizada obtenida en una fisura térmica profunda con emisión gaseosa inestable.',
      status: SampleStatus.QUARANTINED,
      properties: [SampleProperty.VOLATILE, SampleProperty.CRYSTALLINE],
      collectedAt: new Date('2026-03-18T21:40:00.000Z'),
      sector: ExplorationSector.ZONA_ABISAL,
    },
  ];

  findAll(): Sample[] {
    return [...this.samples];
  }

  findOne(id: string): Sample {
    const index = this.findSampleIndexOrThrow(id);
    return this.samples[index];
  }

  create(createSampleInput: CreateSampleInput): Sample {
    const newSample: Sample = {
      id: crypto.randomUUID(),
      title: createSampleInput.title,
      description: createSampleInput.description,
      status: createSampleInput.status,
      properties: [...createSampleInput.properties],
      collectedAt: new Date(createSampleInput.collectedAt),
      sector: createSampleInput.sector,
    };

    this.samples.push(newSample);
    return newSample;
  }

  update(id: string, updateSampleInput: UpdateSampleInput): Sample {
    const index = this.findSampleIndexOrThrow(id);
    const existingSample = this.samples[index];

    const updatedSample: Sample = {
      id: existingSample.id,
      title: updateSampleInput.title ?? existingSample.title,
      description: updateSampleInput.description ?? existingSample.description,
      status: updateSampleInput.status ?? existingSample.status,
      properties:
        updateSampleInput.properties !== undefined
          ? [...updateSampleInput.properties]
          : [...existingSample.properties],
      collectedAt:
        updateSampleInput.collectedAt !== undefined
          ? new Date(updateSampleInput.collectedAt)
          : existingSample.collectedAt,
      sector: updateSampleInput.sector ?? existingSample.sector,
    };

    this.samples[index] = updatedSample;
    return updatedSample;
  }

  remove(id: string): boolean {
    const index = this.findSampleIndexOrThrow(id);
    this.samples.splice(index, 1);
    return true;
  }

  private findSampleIndexOrThrow(id: string): number {
    const index = this.samples.findIndex((sample) => sample.id === id);
    if (index === -1) {
      throw new NotFoundException(`Sample with ID "${id}" not found`);
    }
    return index;
  }
}