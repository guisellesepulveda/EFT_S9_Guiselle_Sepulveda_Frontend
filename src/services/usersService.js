import { request } from './http';

/** GET /api/users → usuarios con sus préstamos (título, autor e ISBN embebidos). */
export function getUsers({ signal } = {}) {
  return request('/api/users', { signal });
}

/** GET /api/users/:id → detalle. Propaga ApiError NOT_FOUND (404) o BAD_REQUEST (400). */
export function getUserById(id, { signal } = {}) {
  return request(`/api/users/${encodeURIComponent(id)}`, { signal });
}
