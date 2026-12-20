import { graphql, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { graphqlRequest } from '../graphqlClient';

const api = graphql.link('http://localhost/graphql');
const QUERY = 'query Prueba($id: ID!) { prueba(id: $id) { id } }';

describe('graphqlRequest', () => {
  it('envía POST /graphql con operationName y variables como objeto, y devuelve data', async () => {
    let received;
    server.use(
      api.query('Prueba', async ({ request, variables, operationName }) => {
        received = { method: request.method, operationName, variables, body: await request.clone().json() };
        return HttpResponse.json({ data: { prueba: { id: variables.id } } });
      }),
    );
    await expect(graphqlRequest({ query: QUERY, operationName: 'Prueba', variables: { id: 'x1' } })).resolves.toEqual({
      prueba: { id: 'x1' },
    });
    expect(received.method).toBe('POST');
    expect(received.operationName).toBe('Prueba');
    expect(received.body.variables).toEqual({ id: 'x1' });
  });

  it('usa un objeto vacío de variables por defecto', async () => {
    let variables;
    server.use(
      api.query('Prueba', ({ variables: vars }) => {
        variables = vars;
        return HttpResponse.json({ data: { prueba: null } });
      }),
    );
    await graphqlRequest({ query: QUERY, operationName: 'Prueba' });
    expect(variables).toEqual({});
  });

  it.each([
    ['BAD_USER_INPUT', 'BAD_REQUEST'],
    ['UNAUTHENTICATED', 'UNAUTHORIZED'],
    ['FORBIDDEN', 'FORBIDDEN'],
    ['NOT_FOUND', 'NOT_FOUND'],
    ['INTERNAL_SERVER_ERROR', 'GRAPHQL_ERROR'],
  ])('un array errors con código %s se convierte en ApiError %s', async (gqlCode, code) => {
    server.use(api.query('Prueba', () => HttpResponse.json({ data: null, errors: [{ message: 'falló', extensions: { code: gqlCode } }] })));
    await expect(graphqlRequest({ query: QUERY, operationName: 'Prueba' })).rejects.toMatchObject({
      code,
      status: 200,
      message: 'falló',
      details: [{ message: 'falló', extensions: { code: gqlCode } }],
    });
  });

  it('un error sin mensaje ni extensions es GRAPHQL_ERROR con mensaje genérico, aunque venga data', async () => {
    server.use(api.query('Prueba', () => HttpResponse.json({ data: { prueba: null }, errors: [{}] })));
    await expect(graphqlRequest({ query: QUERY, operationName: 'Prueba' })).rejects.toMatchObject({
      code: 'GRAPHQL_ERROR',
      message: 'Error en la consulta GraphQL.',
    });
  });

  it('la ausencia de data se convierte en NO_DATA', async () => {
    server.use(api.query('Prueba', () => HttpResponse.json({ errors: [] })));
    await expect(graphqlRequest({ query: QUERY, operationName: 'Prueba' })).rejects.toMatchObject({ code: 'NO_DATA' });
  });

  it('los errores HTTP del endpoint GraphQL se propagan desde http.js', async () => {
    server.use(api.query('Prueba', () => HttpResponse.json({ errors: [{ message: 'x' }] }, { status: 401 })));
    await expect(graphqlRequest({ query: QUERY, operationName: 'Prueba' })).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
  });
});
