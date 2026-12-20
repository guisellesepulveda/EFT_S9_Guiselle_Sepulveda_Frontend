import { ApiError, request } from './http';

const GRAPHQL_ENDPOINT = '/graphql';

/** Mapea extensions.code de GraphQL a los códigos de error de la app. */
const GRAPHQL_CODES = {
  BAD_USER_INPUT: 'BAD_REQUEST',
  UNAUTHENTICATED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
};

/**
 * Cliente GraphQL sobre http.js (POST /graphql con operationName y variables como objeto).
 * Un array `errors` o la ausencia de `data` siempre se convierten en ApiError: ningún fallo se ignora.
 */
export async function graphqlRequest({ query, operationName, variables = {}, signal }) {
  const payload = await request(GRAPHQL_ENDPOINT, {
    method: 'POST',
    body: { operationName, query, variables },
    signal,
    unwrap: false,
  });

  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const [first] = payload.errors;
    throw new ApiError({
      status: 200,
      code: GRAPHQL_CODES[first.extensions?.code] ?? 'GRAPHQL_ERROR',
      message: first.message ?? 'Error en la consulta GraphQL.',
      details: payload.errors,
    });
  }
  if (payload.data == null) {
    throw new ApiError({ status: 200, code: 'NO_DATA', message: 'La respuesta GraphQL no contiene datos.' });
  }
  return payload.data;
}
