import { Injectable, NotFoundException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './entities/sample.entity';
import {
  SampleLocal,
  SampleProperty,
  SampleStatus,
} from './enums/sample.enums';

/**
 * Servicio encargado de gestionar el CRUD de muestras planetarias,
 * la generación de códigos estructurados y la persistencia en archivo JSON.
 */
@Injectable()
export class SamplesService {
  private readonly logFilePath = path.join(
    process.cwd(),
    'data',
    'sample_logs.json',
  );
  private samples: Sample[] = [];

  constructor() {
    this.loadSamples();
  }

  /**
   * Retorna todas las muestras registradas.
   * @returns Arreglo de muestras planetarias.
   */
  findAll(): Sample[] {
    return this.samples.map((sample) => ({
      ...sample,
      properties: [...sample.properties],
    }));
  }

  /**
   * Busca una muestra por su identificador único.
   * @param id Código o identificador de la muestra.
   * @returns La muestra encontrada.
   * @throws NotFoundException Si no existe una muestra con ese ID.
   */
  findOne(id: string): Sample {
    const index = this.findSampleIndexOrThrow(id);
    const sample = this.samples[index];
    return { ...sample, properties: [...sample.properties] };
  }

  /**
   * Crea una nueva muestra, genera su código estructurado y guarda en disco.
   * @param createSampleInput Datos validados de la nueva muestra.
   * @returns La muestra creada.
   */
  create(createSampleInput: CreateSampleInput): Sample {
    const newSample: Sample = {
      id: this.generateSampleCode(
        createSampleInput.status,
        createSampleInput.properties,
        createSampleInput.sector,
      ),
      title: createSampleInput.title,
      description: createSampleInput.description,
      status: createSampleInput.status,
      properties: [...createSampleInput.properties],
      collectedAt: new Date(createSampleInput.collectedAt),
      sector: createSampleInput.sector,
    };

    this.samples.push(newSample);
    this.saveSamples();

    return { ...newSample, properties: [...newSample.properties] };
  }

  /**
   * Actualiza parcialmente una muestra existente y persiste los cambios.
   * @param id Identificador de la muestra a actualizar.
   * @param updateSampleInput Campos a modificar.
   * @returns La muestra actualizada.
   * @throws NotFoundException Si el ID no existe.
   */
  update(id: string, updateSampleInput: UpdateSampleInput): Sample {
    const index = this.findSampleIndexOrThrow(id);
    const current = this.samples[index];

    const updated: Sample = {
      ...current,
      ...updateSampleInput,
      properties: updateSampleInput.properties
        ? [...updateSampleInput.properties]
        : [...current.properties],
      collectedAt: updateSampleInput.collectedAt
        ? new Date(updateSampleInput.collectedAt)
        : current.collectedAt,
    };

    this.samples[index] = updated;
    this.saveSamples();

    return { ...updated, properties: [...updated.properties] };
  }

  /**
   * Elimina una muestra por su identificador y actualiza el archivo JSON.
   * @param id Identificador de la muestra a eliminar.
   * @returns `true` si la muestra fue eliminada.
   * @throws NotFoundException Si el ID no existe.
   */
  remove(id: string): boolean {
    const index = this.findSampleIndexOrThrow(id);
    this.samples.splice(index, 1);
    this.saveSamples();
    return true;
  }

  private findSampleIndexOrThrow(id: string): number {
    const index = this.samples.findIndex((sample) => sample.id === id);
    if (index === -1) {
      throw new NotFoundException(`Sample with ID '${id}' not found`);
    }
    return index;
  }

  /**
   * Genera un código estructurado con formato S-P-LL-NNNN
   * basado en estado, propiedad principal y sector de exploración.
   * @param status Estado actual de la muestra.
   * @param properties Propiedades detectadas.
   * @param sector Sector de exploración.
   * @returns Código identificador único.
   */
  private generateSampleCode(
    status: SampleStatus,
    properties: SampleProperty[],
    sector: SampleLocal,
  ): string {
    const statusMap: Record<SampleStatus, string> = {
      [SampleStatus.Quarantined]: 'Q',
      [SampleStatus.Scanning]: 'S',
      [SampleStatus.Cataloged]: 'C',
      [SampleStatus.Decommissioned]: 'D',
    };

    const propertyMap: Record<SampleProperty, string> = {
      [SampleProperty.Radioactive]: 'R',
      [SampleProperty.Organic]: 'O',
      [SampleProperty.Crystalline]: 'C',
      [SampleProperty.Volatile]: 'V',
    };

    const sectorMap: Record<SampleLocal, string> = {
      [SampleLocal.CraterNorth]: '01',
      [SampleLocal.SubsoilAlpha]: '02',
      [SampleLocal.AbyssalZone]: '03',
    };

    const sCode = statusMap[status];
    const pCode = properties.length > 0 ? propertyMap[properties[0]] : 'X';
    const lCode = sectorMap[sector];
    const uCode = Math.floor(Math.random() * 9000 + 1000).toString();

    return `${sCode}${pCode}-${lCode}-${uCode}`;
  }

  /**
   * Carga las muestras desde el archivo JSON si existe; de lo contrario,
   * inicializa el sistema con 3 muestras de ejemplo.
   */
  private loadSamples(): void {
    if (fs.existsSync(this.logFilePath)) {
      const raw = fs.readFileSync(this.logFilePath, 'utf-8');
      const parsed = JSON.parse(raw) as Array<
        Omit<Sample, 'collectedAt'> & { collectedAt: string }
      >;
      this.samples = parsed.map((item) => ({
        ...item,
        collectedAt: new Date(item.collectedAt),
      }));
      return;
    }

    this.samples = [
      {
        id: this.generateSampleCode(
          SampleStatus.Quarantined,
          [SampleProperty.Radioactive, SampleProperty.Volatile],
          SampleLocal.CraterNorth,
        ),
        title: 'Muestra Radioactiva en Cuarentena',
        description:
          'Muestra geológica extraída del Cráter Norte. Presenta alta emisión radiactiva y comportamiento volátil.',
        status: SampleStatus.Quarantined,
        properties: [SampleProperty.Radioactive, SampleProperty.Volatile],
        collectedAt: new Date('2026-12-10T10:30:00.000Z'),
        sector: SampleLocal.CraterNorth,
      },
      {
        id: this.generateSampleCode(
          SampleStatus.Scanning,
          [SampleProperty.Organic],
          SampleLocal.SubsoilAlpha,
        ),
        title: 'Anomalía Biológica Subterránea',
        description:
          'Muestra orgánica extraída del Subsuelo Alpha. Actualmente está siendo escaneada en el laboratorio.',
        status: SampleStatus.Scanning,
        properties: [SampleProperty.Organic],
        collectedAt: new Date('2026-12-12T14:15:00.000Z'),
        sector: SampleLocal.SubsoilAlpha,
      },
      {
        id: this.generateSampleCode(
          SampleStatus.Cataloged,
          [SampleProperty.Crystalline],
          SampleLocal.AbyssalZone,
        ),
        title: 'Formación Cristalina Abisal',
        description:
          'Muestra cristalina extraída de la Zona Abisal. Ya fue catalogada y archivada sin riesgos.',
        status: SampleStatus.Cataloged,
        properties: [SampleProperty.Crystalline],
        collectedAt: new Date('2026-12-14T18:45:00.000Z'),
        sector: SampleLocal.AbyssalZone,
      },
    ];

    this.saveSamples();
  }

  /**
   * Guarda el arreglo actual de muestras en el archivo JSON local.
   */
  private saveSamples(): void {
    const dir = path.dirname(this.logFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(
      this.logFilePath,
      JSON.stringify(this.samples, null, 2),
      'utf-8',
    );
  }
}