/**
 * @fileoverview Cliente frontend de ExoLab para gestionar muestras planetarias
 * conectándose tanto a la API REST (`/api/samples`) como a la API GraphQL
 * (`/graphql`) del backend NestJS.
 */

'use strict';

/* ==========================================================================
   Configuración y contratos del backend
   ========================================================================== */

/**
 * Origen base por defecto cuando el frontend se abre desde `file://`
 * o desde un servidor estático distinto al puerto 3000 (por ejemplo Live Server).
 * @type {string}
 */
const DEFAULT_BACKEND_ORIGIN = 'http://localhost:3000';

/**
 * URL base del backend NestJS.
 * Si la página ya se sirve desde el puerto 3000, reutiliza `window.location.origin`.
 * @type {string}
 */
const API_BASE_URL =
  (window.location.protocol === 'http:' ||
    window.location.protocol === 'https:') &&
  window.location.port === '3000'
    ? window.location.origin
    : DEFAULT_BACKEND_ORIGIN;

/** @type {string} Endpoint base del controlador REST (`SamplesController`). */
const REST_BASE_URL = `${API_BASE_URL}/api/samples`;

/** @type {string} Endpoint del resolver GraphQL (`SamplesResolver`). */
const GRAPHQL_URL = `${API_BASE_URL}/graphql`;

/**
 * Invierte las claves y valores de un diccionario plano.
 * @param {Record<string, string>} map Diccionario origen.
 * @returns {Record<string, string>} Diccionario invertido.
 */
function invertMap(map) {
  return Object.fromEntries(
    Object.entries(map).map(([key, value]) => [value, key]),
  );
}

/**
 * Mapeo entre los valores string de `SampleStatus` (REST / DTO)
 * y las claves del enum GraphQL registradas con `registerEnumType`.
 * @type {Readonly<Record<string, string>>}
 */
const STATUS_VALUE_TO_GQL = Object.freeze({
  Cuarentenada: 'Quarantined',
  Escaneada: 'Scanning',
  Catalogada: 'Cataloged',
  Decomisionada: 'Decommissioned',
});

/** @type {Readonly<Record<string, string>>} */
const STATUS_GQL_TO_VALUE = Object.freeze(invertMap(STATUS_VALUE_TO_GQL));

/**
 * Mapeo entre los valores string de `SampleProperty` (REST / DTO)
 * y las claves del enum GraphQL registradas con `registerEnumType`.
 * @type {Readonly<Record<string, string>>}
 */
const PROPERTY_VALUE_TO_GQL = Object.freeze({
  Radioactiva: 'Radioactive',
  Organica: 'Organic',
  Cristalina: 'Crystalline',
  Volatil: 'Volatile',
});

/** @type {Readonly<Record<string, string>>} */
const PROPERTY_GQL_TO_VALUE = Object.freeze(invertMap(PROPERTY_VALUE_TO_GQL));

/**
 * Mapeo entre los valores string de `SampleLocal` (REST / DTO)
 * y las claves del enum GraphQL registradas con `registerEnumType`.
 * @type {Readonly<Record<string, string>>}
 */
const SECTOR_VALUE_TO_GQL = Object.freeze({
  'Cráter Norte': 'CraterNorth',
  'Subsuelo Alpha': 'SubsoilAlpha',
  'Zona Abisal': 'AbyssalZone',
});

/** @type {Readonly<Record<string, string>>} */
const SECTOR_GQL_TO_VALUE = Object.freeze(invertMap(SECTOR_VALUE_TO_GQL));

/**
 * Metadatos visuales de cada estado según las clases definidas en `styles.css`.
 * @type {Readonly<Record<string, { label: string, className: string }>>}
 */
const STATUS_BADGE_META = Object.freeze({
  Cuarentenada: { label: 'Quarantined', className: 'status-quarantined' },
  Escaneada: { label: 'Scanning', className: 'status-scanning' },
  Catalogada: { label: 'Cataloged', className: 'status-cataloged' },
  Decomisionada: {
    label: 'Decommissioned',
    className: 'status-decommissioned',
  },
});

/**
 * Metadatos visuales de cada propiedad según las clases definidas en `styles.css`.
 * @type {Readonly<Record<string, { label: string, className: string }>>}
 */
const PROPERTY_TAG_META = Object.freeze({
  Radioactiva: { label: 'Radioactive', className: 'tag-radioactive' },
  Organica: { label: 'Organic', className: 'tag-organic' },
  Cristalina: { label: 'Crystalline', className: 'tag-crystalline' },
  Volatil: { label: 'Volatile', className: 'tag-volatile' },
});

/**
 * @typedef {'rest' | 'graphql'} ApiMode
 */

/**
 * @typedef {Object} SampleDto
 * @property {string} title Título breve de la muestra.
 * @property {string} description Descripción detallada de la muestra.
 * @property {string} status Valor de `SampleStatus`.
 * @property {string[]} properties Arreglo de valores de `SampleProperty`.
 * @property {string} collectedAt Fecha de recolección en formato ISO 8601.
 * @property {string} sector Valor de `SampleLocal`.
 */

/**
 * @typedef {SampleDto & { id: string }} SampleRecord
 */

/* ==========================================================================
   Documentos GraphQL (`SamplesResolver`)
   ========================================================================== */

const SAMPLE_FIELDS = `
  id
  title
  description
  status
  properties
  collectedAt
  sector
`;

const GRAPHQL_QUERIES = Object.freeze({
  samples: `
    query Samples {
      samples {
        ${SAMPLE_FIELDS}
      }
    }
  `,
  sample: `
    query Sample($id: ID!) {
      sample(id: $id) {
        ${SAMPLE_FIELDS}
      }
    }
  `,
  createSample: `
    mutation CreateSample($input: CreateSampleInput!) {
      createSample(input: $input) {
        ${SAMPLE_FIELDS}
      }
    }
  `,
  updateSample: `
    mutation UpdateSample($id: ID!, $input: UpdateSampleInput!) {
      updateSample(id: $id, input: $input) {
        ${SAMPLE_FIELDS}
      }
    }
  `,
  removeSample: `
    mutation RemoveSample($id: ID!) {
      removeSample(id: $id)
    }
  `,
});

/* ==========================================================================
   Estado de la aplicación y referencias del DOM
   ========================================================================== */

/**
 * Estado centralizado de la vista.
 * @type {{
 *   activeApi: ApiMode,
 *   samples: SampleRecord[],
 *   editingId: string | null,
 *   editingOriginalProperties: string[],
 *   isLoading: boolean,
 *   isSubmitting: boolean
 * }}
 */
const state = {
  activeApi: 'rest',
  samples: [],
  editingId: null,
  editingOriginalProperties: [],
  isLoading: false,
  isSubmitting: false,
};

/**
 * Referencias cacheadas a los elementos del DOM.
 */
const dom = {
  apiButtons: Array.from(document.querySelectorAll('.api-btn')),
  form: document.getElementById('sample-form'),
  formTitle: document.getElementById('form-title'),
  sampleIdInput: document.getElementById('sample-id'),
  titleInput: document.getElementById('title'),
  descriptionInput: document.getElementById('description'),
  statusSelect: document.getElementById('status'),
  sectorSelect: document.getElementById('local'),
  propertySelect: document.getElementById('property'),
  dateInput: document.getElementById('date'),
  submitBtn: document.getElementById('submit-btn'),
  cancelEditBtn: document.getElementById('cancel-edit-btn'),
  filterSector: document.getElementById('filter-sector'),
  filterStatus: document.getElementById('filter-status'),
  refreshBtn: document.getElementById('refresh-btn'),
  samplesContainer: document.getElementById('samples-container'),
  feedbackBanner: null,
};

/* ==========================================================================
   Normalización y utilidades de datos
   ========================================================================== */

/**
 * Normaliza una muestra recibida desde REST o GraphQL a los valores string
 * canónicos definidos en `sample.enums.ts`.
 * @param {SampleRecord} raw Muestra devuelta por el servidor.
 * @returns {SampleRecord} Muestra normalizada.
 */
function normalizeSample(raw) {
  return {
    id: String(raw.id),
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    status: STATUS_GQL_TO_VALUE[raw.status] ?? raw.status,
    properties: Array.isArray(raw.properties)
      ? raw.properties.map((prop) => PROPERTY_GQL_TO_VALUE[prop] ?? prop)
      : [],
    collectedAt: String(raw.collectedAt ?? ''),
    sector: SECTOR_GQL_TO_VALUE[raw.sector] ?? raw.sector,
  };
}

/**
 * Convierte un DTO con valores string de REST a claves de enum de GraphQL.
 * @param {SampleDto} dto Datos de entrada validados en el cliente.
 * @returns {SampleDto} Objeto listo para variables GraphQL.
 */
function toGraphQLInput(dto) {
  return {
    title: dto.title,
    description: dto.description,
    status: STATUS_VALUE_TO_GQL[dto.status] ?? dto.status,
    properties: dto.properties.map(
      (prop) => PROPERTY_VALUE_TO_GQL[prop] ?? prop,
    ),
    collectedAt: dto.collectedAt,
    sector: SECTOR_VALUE_TO_GQL[dto.sector] ?? dto.sector,
  };
}

/**
 * Convierte una fecha `YYYY-MM-DD` del input date a ISO 8601 (`YYYY-MM-DDT00:00:00.000Z`).
 * @param {string} dateValue Valor del input `<input type="date">`.
 * @returns {string} Fecha en formato ISO 8601.
 */
function toIsoDateString(dateValue) {
  const parsed = new Date(`${dateValue}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('La fecha de recolección seleccionada no es válida.');
  }
  return parsed.toISOString();
}

/**
 * Formatea una fecha ISO 8601 a `YYYY-MM-DD` para mostrarla y rellenar inputs date.
 * @param {string} isoString Fecha en formato ISO 8601.
 * @returns {string} Fecha formateada como `YYYY-MM-DD`.
 */
function formatDateForUi(isoString) {
  if (!isoString) {
    return '';
  }
  const isoPrefix = /^(\d{4}-\d{2}-\d{2})/.exec(isoString);
  if (isoPrefix) {
    return isoPrefix[1];
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return parsed.toISOString().slice(0, 10);
}

/**
 * Obtiene la fecha local actual en formato `YYYY-MM-DD`.
 * @returns {string} Fecha de hoy.
 */
function getTodayDateValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Extrae un mensaje legible de un error HTTP o de red.
 * @param {Response} response Respuesta HTTP fallida.
 * @returns {Promise<string>} Mensaje descriptivo del error.
 */
async function extractHttpErrorMessage(response) {
  const fallback = `Error HTTP ${response.status}${response.statusText ? ` (${response.statusText})` : ''}.`;
  try {
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const body = await response.json();
      if (Array.isArray(body?.message) && body.message.length > 0) {
        return body.message.join(' | ');
      }
      if (typeof body?.message === 'string' && body.message.trim() !== '') {
        return body.message;
      }
      if (typeof body?.error === 'string' && body.error.trim() !== '') {
        return body.error;
      }
    } else {
      const text = (await response.text()).trim();
      if (text) {
        return text;
      }
    }
  } catch {
    // Se conserva el mensaje de respaldo si no es posible leer el cuerpo.
  }
  return fallback;
}

/**
 * Traduce errores de red (`TypeError` de `fetch`) a un mensaje claro para el usuario.
 * @param {unknown} error Error capturado.
 * @param {ApiMode} apiMode API que originó la petición.
 * @returns {Error} Error normalizado con mensaje legible.
 */
function normalizeRequestError(error, apiMode) {
  if (error instanceof TypeError) {
    const apiLabel = apiMode === 'rest' ? 'REST' : 'GraphQL';
    return new Error(
      `No se pudo conectar con el servidor (${apiLabel}) en ${API_BASE_URL}. ` +
        'Verifica que el backend NestJS esté en ejecución y con CORS habilitado.',
    );
  }
  if (error instanceof Error) {
    return error;
  }
  return new Error('Ocurrió un error inesperado al comunicarse con el servidor.');
}

/* ==========================================================================
   Clientes HTTP (REST y GraphQL)
   ========================================================================== */

/**
 * Ejecuta una petición HTTP contra el controlador REST `/api/samples`.
 * @param {string} path Ruta relativa (ej. `''` o `'/' + encodeURIComponent(id)`).
 * @param {RequestInit} [options={}] Opciones de `fetch`.
 * @returns {Promise<any>} Cuerpo JSON devuelto por el servidor.
 */
async function restRequest(path, options = {}) {
  try {
    const response = await fetch(`${REST_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const message = await extractHttpErrorMessage(response);
      throw new Error(message);
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      return await response.json();
    }
    const text = await response.text();
    if (text === 'true') return true;
    if (text === 'false') return false;
    return text;
  } catch (error) {
    throw normalizeRequestError(error, 'rest');
  }
}

/**
 * Ejecuta una query o mutation contra el endpoint GraphQL `/graphql`.
 * @param {string} query Documento GraphQL.
 * @param {Record<string, any>} [variables={}] Variables de la operación.
 * @returns {Promise<any>} Propiedad `data` de la respuesta GraphQL.
 */
async function graphqlRequest(query, variables = {}) {
  try {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      const message = await extractHttpErrorMessage(response);
      if (response.status === 404) {
        throw new Error(
          `El endpoint GraphQL (${GRAPHQL_URL}) no está disponible (404). ` +
            'Verifica que GraphQLModule esté registrado en src/app.module.ts.',
        );
      }
      throw new Error(message);
    }

    const payload = await response.json();
    if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
      const messages = payload.errors
        .map((err) => err?.message || 'Error de GraphQL')
        .join(' | ');
      throw new Error(messages);
    }

    if (!payload?.data) {
      throw new Error('El servidor GraphQL no devolvió datos en la respuesta.');
    }

    return payload.data;
  } catch (error) {
    throw normalizeRequestError(error, 'graphql');
  }
}

/**
 * Adaptador unificado de CRUD para las APIs REST y GraphQL.
 */
const samplesApi = {
  /**
   * Obtiene todas las muestras registradas.
   * @param {ApiMode} mode API a consultar.
   * @returns {Promise<SampleRecord[]>} Listado de muestras normalizadas.
   */
  async findAll(mode) {
    if (mode === 'graphql') {
      const data = await graphqlRequest(GRAPHQL_QUERIES.samples);
      return (data.samples ?? []).map(normalizeSample);
    }
    const data = await restRequest('');
    return Array.isArray(data) ? data.map(normalizeSample) : [];
  },

  /**
   * Obtiene una muestra por su ID.
   * @param {ApiMode} mode API a consultar.
   * @param {string} id Identificador de la muestra.
   * @returns {Promise<SampleRecord>} Muestra normalizada.
   */
  async findOne(mode, id) {
    if (mode === 'graphql') {
      const data = await graphqlRequest(GRAPHQL_QUERIES.sample, { id });
      return normalizeSample(data.sample);
    }
    const data = await restRequest(`/${encodeURIComponent(id)}`);
    return normalizeSample(data);
  },

  /**
   * Crea una nueva muestra en el backend.
   * @param {ApiMode} mode API a utilizar.
   * @param {SampleDto} dto Datos validados según `CreateSampleInput`.
   * @returns {Promise<SampleRecord>} Muestra creada y normalizada.
   */
  async create(mode, dto) {
    if (mode === 'graphql') {
      const data = await graphqlRequest(GRAPHQL_QUERIES.createSample, {
        input: toGraphQLInput(dto),
      });
      return normalizeSample(data.createSample);
    }
    const data = await restRequest('', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    return normalizeSample(data);
  },

  /**
   * Actualiza parcialmente una muestra existente.
   * @param {ApiMode} mode API a utilizar.
   * @param {string} id Identificador de la muestra.
   * @param {Partial<SampleDto>} dto Campos a actualizar según `UpdateSampleInput`.
   * @returns {Promise<SampleRecord>} Muestra actualizada y normalizada.
   */
  async update(mode, id, dto) {
    if (mode === 'graphql') {
      const data = await graphqlRequest(GRAPHQL_QUERIES.updateSample, {
        id,
        input: toGraphQLInput(dto),
      });
      return normalizeSample(data.updateSample);
    }
    const data = await restRequest(`/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(dto),
    });
    return normalizeSample(data);
  },

  /**
   * Elimina una muestra por su ID.
   * @param {ApiMode} mode API a utilizar.
   * @param {string} id Identificador de la muestra.
   * @returns {Promise<boolean>} `true` si fue eliminada correctamente.
   */
  async remove(mode, id) {
    if (mode === 'graphql') {
      const data = await graphqlRequest(GRAPHQL_QUERIES.removeSample, { id });
      return Boolean(data.removeSample);
    }
    const data = await restRequest(`/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return Boolean(data);
  },
};

/* ==========================================================================
   Mensajes de estado y error (sin modificar `styles.css`)
   ========================================================================== */

/**
 * Crea (si no existe) el banner de notificaciones sobre `#samples-container`.
 * @returns {HTMLDivElement} Elemento del banner.
 */
function ensureFeedbackBanner() {
  if (dom.feedbackBanner) {
    return dom.feedbackBanner;
  }
  const banner = document.createElement('div');
  banner.id = 'app-feedback';
  banner.setAttribute('role', 'alert');
  banner.setAttribute('aria-live', 'polite');
  banner.hidden = true;
  banner.style.padding = '0.75rem 1rem';
  banner.style.marginBottom = '1rem';
  banner.style.borderRadius = '8px';
  banner.style.fontSize = '0.88rem';
  banner.style.border = '1px solid var(--border-color)';
  banner.style.lineHeight = '1.4';
  dom.samplesContainer.parentElement?.insertBefore(
    banner,
    dom.samplesContainer,
  );
  dom.feedbackBanner = banner;
  return banner;
}

/**
 * Muestra un mensaje de retroalimentación (error, éxito o información).
 * @param {string} message Texto a mostrar.
 * @param {'error' | 'success' | 'info'} [type='info'] Tipo de aviso.
 */
function showFeedback(message, type = 'info') {
  const banner = ensureFeedbackBanner();
  const palette = {
    error: {
      bg: 'rgba(224, 82, 99, 0.14)',
      border: 'rgba(224, 82, 99, 0.45)',
      color: '#fecdd3',
    },
    success: {
      bg: 'rgba(16, 185, 129, 0.14)',
      border: 'rgba(16, 185, 129, 0.45)',
      color: '#a7f3d0',
    },
    info: {
      bg: 'rgba(56, 189, 248, 0.12)',
      border: 'rgba(56, 189, 248, 0.35)',
      color: 'var(--text-primary)',
    },
  };
  const colors = palette[type] ?? palette.info;
  banner.style.backgroundColor = colors.bg;
  banner.style.borderColor = colors.border;
  banner.style.color = colors.color;
  banner.textContent = message;
  banner.hidden = false;
}

/**
 * Oculta el banner de notificaciones.
 */
function clearFeedback() {
  if (dom.feedbackBanner) {
    dom.feedbackBanner.hidden = true;
    dom.feedbackBanner.textContent = '';
  }
}

/* ==========================================================================
   Renderizado de tarjetas y estados vacíos
   ========================================================================== */

/**
 * Obtiene las muestras visibles aplicando los filtros `#filter-sector` y `#filter-status`.
 * @returns {SampleRecord[]} Muestras filtradas.
 */
function getFilteredSamples() {
  const selectedSector = dom.filterSector.value;
  const selectedStatus = dom.filterStatus.value;

  return state.samples.filter((sample) => {
    const matchesSector =
      selectedSector === 'all' || sample.sector === selectedSector;
    const matchesStatus =
      selectedStatus === 'all' || sample.status === selectedStatus;
    return matchesSector && matchesStatus;
  });
}

/**
 * Renderiza un mensaje de estado (carga, vacío o error) dentro de `#samples-container`.
 * @param {string} message Texto informativo.
 */
function renderContainerMessage(message) {
  dom.samplesContainer.replaceChildren();
  const empty = document.createElement('p');
  empty.className = 'sample-description';
  empty.style.gridColumn = '1 / -1';
  empty.style.padding = '1rem 0';
  empty.textContent = message;
  dom.samplesContainer.appendChild(empty);
}

/**
 * Construye el elemento `<article class="sample-card">` para una muestra,
 * usando exactamente las clases definidas en `styles.css`.
 * @param {SampleRecord} sample Muestra a renderizar.
 * @returns {HTMLElement} Tarjeta DOM lista para insertar.
 */
function createSampleCard(sample) {
  const card = document.createElement('article');
  card.className = 'sample-card';

  // Encabezado: ID, título y badge de estado
  const header = document.createElement('div');
  header.className = 'sample-card-header';

  const titleWrapper = document.createElement('div');
  const idSpan = document.createElement('span');
  idSpan.className = 'sample-id';
  idSpan.textContent = `ID: #${sample.id}`;

  const titleEl = document.createElement('h3');
  titleEl.textContent = sample.title;

  titleWrapper.append(idSpan, titleEl);

  const statusMeta = STATUS_BADGE_META[sample.status] ?? {
    label: sample.status,
    className: 'status-decommissioned',
  };
  const badge = document.createElement('span');
  badge.className = `badge ${statusMeta.className}`;
  badge.textContent = statusMeta.label;

  header.append(titleWrapper, badge);

  // Descripción
  const descriptionEl = document.createElement('p');
  descriptionEl.className = 'sample-description';
  descriptionEl.textContent = sample.description;

  // Metadatos: Sector y fecha de recolección
  const meta = document.createElement('div');
  meta.className = 'sample-meta';

  const sectorSpan = document.createElement('span');
  const sectorLabel = document.createElement('strong');
  sectorLabel.textContent = 'Sector: ';
  sectorSpan.append(sectorLabel, document.createTextNode(sample.sector));

  const dateSpan = document.createElement('span');
  const dateLabel = document.createElement('strong');
  dateLabel.textContent = 'Fecha: ';
  dateSpan.append(
    dateLabel,
    document.createTextNode(formatDateForUi(sample.collectedAt)),
  );

  meta.append(sectorSpan, dateSpan);

  // Etiquetas de propiedades
  const tags = document.createElement('div');
  tags.className = 'sample-tags';
  for (const prop of sample.properties) {
    const propMeta = PROPERTY_TAG_META[prop] ?? { label: prop, className: '' };
    const tag = document.createElement('span');
    tag.className = propMeta.className ? `tag ${propMeta.className}` : 'tag';
    tag.textContent = propMeta.label;
    tags.appendChild(tag);
  }

  // Botones de acción (Editar / Eliminar)
  const actions = document.createElement('div');
  actions.className = 'sample-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn btn-sm btn-outline';
  editBtn.dataset.action = 'edit';
  editBtn.dataset.id = sample.id;
  editBtn.textContent = 'Editar';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-sm btn-danger';
  deleteBtn.dataset.action = 'delete';
  deleteBtn.dataset.id = sample.id;
  deleteBtn.textContent = 'Eliminar';

  actions.append(editBtn, deleteBtn);

  card.append(header, descriptionEl, meta, tags, actions);
  return card;
}

/**
 * Renderiza el listado actual de muestras filtradas dentro de `#samples-container`.
 */
function renderSamples() {
  if (state.isLoading) {
    renderContainerMessage('Cargando muestras desde el servidor...');
    return;
  }

  const filtered = getFilteredSamples();
  if (filtered.length === 0) {
    const hasActiveFilter =
      dom.filterSector.value !== 'all' || dom.filterStatus.value !== 'all';
    renderContainerMessage(
      hasActiveFilter
        ? 'No hay muestras que coincidan con los filtros seleccionados.'
        : 'No hay muestras registradas todavía. Usa el formulario para agregar una.',
    );
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const sample of filtered) {
    fragment.appendChild(createSampleCard(sample));
  }
  dom.samplesContainer.replaceChildren(fragment);
}

/* ==========================================================================
   Gestión del formulario (crear / editar)
   ========================================================================== */

/**
 * Lee y valida los valores actuales del formulario, produciendo un DTO
 * compatible exactamente con `CreateSampleInput` / `UpdateSampleInput`.
 * @returns {SampleDto} Datos listos para enviar al backend.
 */
function buildDtoFromForm() {
  const title = dom.titleInput.value.trim();
  const description = dom.descriptionInput.value.trim();
  const status = dom.statusSelect.value;
  const sector = dom.sectorSelect.value;
  const selectedProperty = dom.propertySelect.value;
  const dateValue = dom.dateInput.value;

  if (!title || !description) {
    throw new Error('El título y la descripción son obligatorios.');
  }
  if (!dateValue) {
    throw new Error('Debes indicar la fecha de recolección.');
  }

  // Al editar una muestra con varias propiedades, conserva las adicionales si
  // la propiedad principal del <select> no fue cambiada.
  let properties = [selectedProperty];
  if (
    state.editingId &&
    state.editingOriginalProperties.length > 1 &&
    state.editingOriginalProperties[0] === selectedProperty
  ) {
    properties = [...state.editingOriginalProperties];
  }

  return {
    title,
    description,
    status,
    properties,
    collectedAt: toIsoDateString(dateValue),
    sector,
  };
}

/**
 * Activa el modo edición y rellena el formulario con los datos de una muestra.
 * @param {SampleRecord} sample Muestra a editar.
 */
function enterEditMode(sample) {
  state.editingId = sample.id;
  state.editingOriginalProperties = [...sample.properties];

  dom.sampleIdInput.value = sample.id;
  dom.titleInput.value = sample.title;
  dom.descriptionInput.value = sample.description;
  dom.statusSelect.value = sample.status;
  dom.sectorSelect.value = sample.sector;
  if (sample.properties.length > 0) {
    dom.propertySelect.value = sample.properties[0];
  }
  dom.dateInput.value = formatDateForUi(sample.collectedAt);

  dom.formTitle.textContent = `Editar Muestra #${sample.id}`;
  dom.submitBtn.textContent = 'Guardar Cambios';
  dom.cancelEditBtn.hidden = false;
  dom.titleInput.focus();
}

/**
 * Sale del modo edición y restablece el formulario al estado inicial.
 */
function resetFormMode() {
  state.editingId = null;
  state.editingOriginalProperties = [];
  dom.form.reset();
  dom.sampleIdInput.value = '';
  dom.dateInput.value = getTodayDateValue();
  dom.formTitle.textContent = 'Registrar Nueva Muestra';
  dom.submitBtn.textContent = 'Guardar Muestra';
  dom.cancelEditBtn.hidden = true;
}

/**
 * Actualiza el estado visual de los botones `.api-btn` según la API activa.
 */
function updateApiSwitcherUI() {
  for (const btn of dom.apiButtons) {
    const isActive = btn.dataset.api === state.activeApi;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  }
}

/* ==========================================================================
   Flujos de interacción y eventos
   ========================================================================== */

/**
 * Recarga el listado de muestras desde la API activa (`rest` o `graphql`).
 * @param {{ keepFeedback?: boolean }} [options={}] Opciones de visualización.
 */
async function loadSamples(options = {}) {
  state.isLoading = true;
  dom.refreshBtn.disabled = true;
  if (!options.keepFeedback) {
    clearFeedback();
  }
  renderSamples();

  try {
    state.samples = await samplesApi.findAll(state.activeApi);
    state.isLoading = false;
    renderSamples();
  } catch (error) {
    state.isLoading = false;
    state.samples = [];
    const message =
      error instanceof Error ? error.message : 'Error al cargar las muestras.';
    showFeedback(message, 'error');
    renderContainerMessage('No se pudieron cargar las muestras del servidor.');
  } finally {
    dom.refreshBtn.disabled = false;
  }
}

/**
 * Maneja el cambio entre API REST y API GraphQL desde los botones `.api-btn`.
 * @param {Event} event Evento click del botón.
 */
async function handleApiSwitch(event) {
  const button = event.currentTarget;
  const nextApi = button.dataset.api;
  if ((nextApi !== 'rest' && nextApi !== 'graphql') || nextApi === state.activeApi) {
    return;
  }

  state.activeApi = nextApi;
  updateApiSwitcherUI();
  const label = nextApi === 'rest' ? 'API REST' : 'API GraphQL';
  showFeedback(`Conectado a ${label}. Actualizando muestras...`, 'info');
  await loadSamples({ keepFeedback: true });
}

/**
 * Maneja el envío del formulario para crear o editar una muestra.
 * @param {SubmitEvent} event Evento submit de `#sample-form`.
 */
async function handleFormSubmit(event) {
  event.preventDefault();
  if (state.isSubmitting) {
    return;
  }

  let dto;
  try {
    dto = buildDtoFromForm();
  } catch (error) {
    showFeedback(error.message, 'error');
    return;
  }

  state.isSubmitting = true;
  const wasEditing = Boolean(state.editingId);
  const targetId = state.editingId;
  dom.submitBtn.disabled = true;
  dom.submitBtn.textContent = wasEditing ? 'Actualizando...' : 'Guardando...';

  try {
    const apiLabel = state.activeApi === 'rest' ? 'REST' : 'GraphQL';
    if (wasEditing && targetId) {
      const updated = await samplesApi.update(state.activeApi, targetId, dto);
      resetFormMode();
      showFeedback(
        `Muestra #${updated.id} actualizada mediante ${apiLabel}.`,
        'success',
      );
    } else {
      const created = await samplesApi.create(state.activeApi, dto);
      resetFormMode();
      showFeedback(
        `Muestra #${created.id} creada mediante ${apiLabel}.`,
        'success',
      );
    }
    await loadSamples({ keepFeedback: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Error al guardar la muestra.';
    showFeedback(message, 'error');
  } finally {
    state.isSubmitting = false;
    dom.submitBtn.disabled = false;
    dom.submitBtn.textContent = state.editingId
      ? 'Guardar Cambios'
      : 'Guardar Muestra';
  }
}

/**
 * Maneja los clics en los botones Editar y Eliminar dentro de `#samples-container`.
 * @param {MouseEvent} event Evento click delegado.
 */
async function handleContainerClick(event) {
  const button = event.target.closest('button[data-action][data-id]');
  if (!button) {
    return;
  }

  const { action, id } = button.dataset;
  if (!id) {
    return;
  }

  if (action === 'edit') {
    button.disabled = true;
    try {
      const sample = await samplesApi.findOne(state.activeApi, id);
      enterEditMode(sample);
      clearFeedback();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : `No se pudo obtener la muestra #${id}.`;
      showFeedback(message, 'error');
    } finally {
      button.disabled = false;
    }
    return;
  }

  if (action === 'delete') {
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar la muestra #${id}? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) {
      return;
    }

    button.disabled = true;
    try {
      const apiLabel = state.activeApi === 'rest' ? 'REST' : 'GraphQL';
      await samplesApi.remove(state.activeApi, id);
      if (state.editingId === id) {
        resetFormMode();
      }
      showFeedback(
        `Muestra #${id} eliminada mediante ${apiLabel}.`,
        'success',
      );
      await loadSamples({ keepFeedback: true });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : `No se pudo eliminar la muestra #${id}.`;
      showFeedback(message, 'error');
      button.disabled = false;
    }
  }
}

/**
 * Registra todos los listeners de eventos e inicia la carga de muestras.
 */
function init() {
  if (!dom.dateInput.value) {
    dom.dateInput.value = getTodayDateValue();
  }

  updateApiSwitcherUI();

  for (const btn of dom.apiButtons) {
    btn.addEventListener('click', handleApiSwitch);
  }

  dom.form.addEventListener('submit', handleFormSubmit);
  dom.cancelEditBtn.addEventListener('click', () => {
    resetFormMode();
    clearFeedback();
  });
  dom.filterSector.addEventListener('change', renderSamples);
  dom.filterStatus.addEventListener('change', renderSamples);
  dom.refreshBtn.addEventListener('click', () => loadSamples());
  dom.samplesContainer.addEventListener('click', handleContainerClick);

  loadSamples();
}

document.addEventListener('DOMContentLoaded', init);
