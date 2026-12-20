import { STATUS } from '../features/asyncEntry';

/** Construye una entrada asíncrona en estado succeeded para preloadedState. */
export function succeededEntry(data) {
  return { status: STATUS.SUCCEEDED, data, error: null, requestId: null };
}

/** Lee el cuerpo JSON de una Response. */
export async function jsonOf(responsePromise) {
  const response = await responsePromise;
  return { status: response.status, body: await response.json() };
}

/** POST GraphQL directo (para probar handlers sin pasar por el cliente). */
export function postGraphql(operationName, query, variables) {
  return fetch('http://localhost/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operationName, query, variables }),
  });
}
