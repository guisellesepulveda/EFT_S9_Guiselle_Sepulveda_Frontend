import { request } from './http';

/** GET /api/genres → géneros con la cantidad total de libros de cada uno. */
export function getGenres({ signal } = {}) {
  return request('/api/genres', { signal });
}
