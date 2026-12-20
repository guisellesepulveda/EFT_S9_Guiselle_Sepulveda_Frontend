import { request } from './http';

/** GET /api/stats → resumen de la biblioteca para el inicio. */
export function getStats({ signal } = {}) {
  return request('/api/stats', { signal });
}
