import { server } from '../server';
import { createHandlers } from '../handlers';
import { getStats, listUsersWithLoans } from '../db';
import { FECHA_REFERENCIA } from '../data/reference';
import { jsonOf, postGraphql } from '../../test-utils/fixtures';
import { BOOK_QUERY, BOOKS_BY_GENRE_QUERY } from '../../services/queries';

const get = (path) => fetch(`http://localhost${path}`);

describe('handlers REST', () => {
  it('GET /api/users devuelve los usuarios con préstamos embebidos', async () => {
    const { status, body } = await jsonOf(get('/api/users'));
    expect(status).toBe(200);
    expect(body.data).toEqual(listUsersWithLoans());
  });

  it('GET /api/users/:id devuelve el detalle, 400 con id inválido y 404 si no existe', async () => {
    expect((await jsonOf(get('/api/users/u01'))).body.data.id).toBe('u01');
    const invalid = await jsonOf(get('/api/users/abc'));
    expect(invalid).toEqual({ status: 400, body: { error: { code: 'BAD_REQUEST', message: expect.stringContaining('abc') } } });
    const missing = await jsonOf(get('/api/users/u99'));
    expect(missing).toEqual({ status: 404, body: { error: { code: 'NOT_FOUND', message: expect.stringContaining('u99') } } });
  });

  it('GET /api/genres y GET /api/stats responden con data', async () => {
    expect((await jsonOf(get('/api/genres'))).body.data).toHaveLength(6);
    expect((await jsonOf(get('/api/stats'))).body.data).toEqual(getStats(FECHA_REFERENCIA));
  });

  it('GET /api/stats usa la fecha "hoy" inyectada', async () => {
    server.use(...createHandlers({ today: () => '2099-01-01' }));
    expect((await jsonOf(get('/api/stats'))).body.data).toEqual(getStats('2099-01-01'));
  });
});

describe('handlers GraphQL (graphql.link("/graphql"))', () => {
  it('BooksByGenre aplica el límite por defecto de 10 y calcula copias', async () => {
    const { body } = await jsonOf(postGraphql('BooksByGenre', BOOKS_BY_GENRE_QUERY, { genre: 'fantasia' }));
    const result = body.data.booksByGenre;
    expect(result.limit).toBe(10);
    expect(result.books).toHaveLength(10);
    expect(result.total).toBeGreaterThan(10);
    expect(result.books[0]).toEqual(
      expect.objectContaining({ borrowedCopies: expect.any(Number), availableCopies: expect.any(Number), currentBorrowers: expect.any(Array) }),
    );
  });

  it.each([11, 0, 2.5])('BooksByGenre con limit=%s devuelve un error GraphQL BAD_USER_INPUT', async (limit) => {
    const { status, body } = await jsonOf(postGraphql('BooksByGenre', BOOKS_BY_GENRE_QUERY, { genre: 'fantasia', limit }));
    expect(status).toBe(200);
    expect(body.data).toBeNull();
    expect(body.errors[0].extensions.code).toBe('BAD_USER_INPUT');
  });

  it('BooksByGenre con un género inexistente devuelve NOT_FOUND', async () => {
    const { body } = await jsonOf(postGraphql('BooksByGenre', BOOKS_BY_GENRE_QUERY, { genre: 'terror', limit: 5 }));
    expect(body.errors[0]).toEqual({ message: 'No existe el género "terror".', extensions: { code: 'NOT_FOUND' } });
  });

  it('Book devuelve el detalle o un error NOT_FOUND', async () => {
    expect((await jsonOf(postGraphql('Book', BOOK_QUERY, { id: 'b01' }))).body.data.book.id).toBe('b01');
    const { body } = await jsonOf(postGraphql('Book', BOOK_QUERY, { id: 'b99' }));
    expect(body.errors[0].extensions.code).toBe('NOT_FOUND');
  });
});

describe('escenarios de error simulados', () => {
  // Reloj del escenario controlado: avanzar más de 1 s convierte la siguiente petición en un "reintento".
  let time;
  const withScenario = (scenario) => server.use(...createHandlers({ scenario, scenarioClock: () => time }));
  const later = () => {
    time += 2000;
  };
  beforeEach(() => {
    time = 0;
  });

  it.each([
    ['400', 400, 'BAD_REQUEST'],
    ['401', 401, 'UNAUTHORIZED'],
    ['404', 404, 'NOT_FOUND'],
    ['500', 500, 'SERVER_ERROR'],
  ])('escenario %s: la primera petición falla con %i y el reintento funciona', async (scenario, status, code) => {
    withScenario(scenario);
    const failed = await jsonOf(get('/api/genres'));
    expect(failed.status).toBe(status);
    expect(failed.body.error.code).toBe(code);
    expect((await get('/api/genres')).status).toBe(status);
    later();
    expect((await get('/api/genres')).status).toBe(200);
  });

  it('escenario network produce un error de red en REST y GraphQL', async () => {
    withScenario('network');
    await expect(get('/api/users')).rejects.toThrow(TypeError);
    await expect(postGraphql('Book', BOOK_QUERY, { id: 'b01' })).rejects.toThrow(TypeError);
  });

  it('escenario graphql-error afecta solo a GraphQL, con un array errors', async () => {
    withScenario('graphql-error');
    expect((await get('/api/stats')).status).toBe(200);
    const { body } = await jsonOf(postGraphql('BooksByGenre', BOOKS_BY_GENRE_QUERY, { genre: 'poesia' }));
    expect(body.errors[0].extensions.code).toBe('INTERNAL_SERVER_ERROR');
    later();
    const retry = await jsonOf(postGraphql('BooksByGenre', BOOKS_BY_GENRE_QUERY, { genre: 'poesia' }));
    expect(retry.body.data.booksByGenre.genre.id).toBe('poesia');
  });

  it('los escenarios HTTP también afectan a las operaciones GraphQL y al detalle de usuario', async () => {
    withScenario('500');
    expect((await postGraphql('Book', BOOK_QUERY, { id: 'b01' })).status).toBe(500);
    expect((await get('/api/users/u01')).status).toBe(500);
    expect((await get('/api/users')).status).toBe(500);
    expect((await get('/api/stats')).status).toBe(500);
  });
});
