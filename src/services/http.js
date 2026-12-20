/**
 * Cliente HTTP común (REST y GraphQL). Convierte cualquier fallo en un ApiError tipado
 * para que la UI muestre un mensaje específico por código y nunca ignore un error.
 */
export class ApiError extends Error {
  constructor({ status = 0, code, message, details = null }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** Versión serializable para guardar en Redux. */
  toJSON() {
    return { name: this.name, status: this.status, code: this.code, message: this.message, details: this.details };
  }
}

const STATUS_CODES = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
};

/** Traduce un status HTTP a un código de error de la app. */
export function codeFromStatus(status) {
  if (STATUS_CODES[status]) return STATUS_CODES[status];
  if (status >= 500) return 'SERVER_ERROR';
  return 'UNKNOWN';
}

/** Normaliza cualquier error a un objeto serializable (lo usan los thunks con rejectWithValue). */
export function toSerializableError(error) {
  if (error instanceof ApiError) return error.toJSON();
  return { name: 'Error', status: 0, code: 'UNKNOWN', message: error?.message ?? 'Error desconocido.', details: null };
}

function buildUrl(path) {
  return new URL(path, window.location.origin).toString();
}

async function readJson(response) {
  const text = await response.text();
  if (!text) return { ok: true, value: null };
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, value: null };
  }
}

/**
 * Ejecuta una petición y devuelve `payload.data` (o el payload completo con unwrap: false).
 * @throws {ApiError} BAD_REQUEST | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | SERVER_ERROR | UNKNOWN |
 *   NETWORK_ERROR | ABORTED | INVALID_JSON | NO_DATA
 */
export async function request(path, { method = 'GET', body, signal, unwrap = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new ApiError({ code: 'ABORTED', message: 'La solicitud fue cancelada.' });
    }
    throw new ApiError({ code: 'NETWORK_ERROR', message: 'No fue posible conectar con el servidor.' });
  }

  const json = await readJson(response);

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      code: codeFromStatus(response.status),
      message: json.value?.error?.message ?? `El servidor respondió con el estado ${response.status}.`,
      details: json.value,
    });
  }
  if (!json.ok) {
    throw new ApiError({ status: response.status, code: 'INVALID_JSON', message: 'La respuesta del servidor no es un JSON válido.' });
  }
  if (!unwrap) return json.value ?? {};
  if (json.value?.data == null) {
    throw new ApiError({ status: response.status, code: 'NO_DATA', message: 'La respuesta del servidor no contiene datos.' });
  }
  return json.value.data;
}
