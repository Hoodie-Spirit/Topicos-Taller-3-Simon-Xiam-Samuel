import { registerEnumType } from '@nestjs/graphql';

/**
 * Estado actual de una muestra planetaria.
 */
export enum SampleStatus {
  Quarantined = 'Cuarentenada',
  Scanning = 'Escaneada',
  Cataloged = 'Catalogada',
  Decommissioned = 'Decomisionada',
}

/**
 * Propiedades físicas/químicas detectadas en una muestra.
 */
export enum SampleProperty {
  Radioactive = 'Radioactiva',
  Organic = 'Organica',
  Crystalline = 'Cristalina',
  Volatile = 'Volatil',
}

/**
 * Sector o bioma de exploración donde fue hallada la muestra.
 */
export enum SampleLocal {
  CraterNorth = 'Cráter Norte',
  SubsoilAlpha = 'Subsuelo Alpha',
  AbyssalZone = 'Zona Abisal',
}

registerEnumType(SampleStatus, { name: 'SampleStatus' });
registerEnumType(SampleProperty, { name: 'SampleProperty' });
registerEnumType(SampleLocal, { name: 'SampleLocal' });