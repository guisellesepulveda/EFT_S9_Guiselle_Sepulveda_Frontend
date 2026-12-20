import { graphql, http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { getUserById, getUsers } from '../usersService';
import { getGenres } from '../genresService';
import { getStats } from '../statsService';
import { BOOKS_PER_GENRE_LIMIT, getBookById, getBooksByGenre } from '../booksService';
import { ERROR_MESSAGES, getErrorMessage } from '../errorMessages';
import { findBook, findBooksByGenre, getStats as dbStats, listGenres, listUsersWithLoans } from '../../mocks/db';
import { FECHA_REFERENCIA } from '../../mocks/data/reference';

describe('servicios REST', () => {
  it('getUsers obtiene los usuarios con préstamos', async () => {
    await expect(getUsers()).resolves.toEqual(listUsersWithLoans());
  });

  it('getUserById obtiene el detalle y propaga NOT_FOUND (404) y BAD_REQUEST (400)', async () => {
    expect((await getUserById('u02')).id).toBe('u02');
    await expect(getUserById('u99')).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404 });
    await expect(getUserById('x')).rejects.toMatchObject({ code: 'BAD_REQUEST', status: 400 });
  });

  it('getUserById codifica el id en la URL', async () => {
    let path;
    server.use(
      http.get('/api/users/:id', ({ request }) => {
        path = new URL(request.url).pathname;
        return HttpResponse.json({ data: {} });
      }),
    );
    await getUserById('a b');
    expect(path).toBe('/api/users/a%20b');
  });

  it('getGenres y getStats obtienen géneros y resumen', async () => {
    await expect(getGenres()).resolves.toEqual(listGenres());
    await expect(getStats()).resolves.toEqual(dbStats(FECHA_REFERENCIA));
  });
});

describe('servicios GraphQL', () => {
  it('getBooksByGenre envía el límite de 10 y devuelve booksByGenre', async () => {
    let variables;
    server.events.on('request:start', async ({ request }) => {
      variables = (await request.clone().json()).variables;
    });
    await expect(getBooksByGenre({ genre: 'fantasia' })).resolves.toEqual(findBooksByGenre('fantasia', 10));
    expect(variables).toEqual({ genre: 'fantasia', limit: BOOKS_PER_GENRE_LIMIT });
  });

  it('getBooksByGenre con un límite mayor a 10 recibe el error del backend', async () => {
    await expect(getBooksByGenre({ genre: 'fantasia', limit: 11 })).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('getBookById devuelve el libro o NOT_FOUND', async () => {
    await expect(getBookById('b03')).resolves.toEqual(findBook('b03'));
    await expect(getBookById('b99')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('getBookById propaga errores GraphQL genéricos', async () => {
    server.use(graphql.link('/graphql').query('Book', () => HttpResponse.json({ errors: [{ message: 'caído' }] })));
    await expect(getBookById('b01')).rejects.toMatchObject({ code: 'GRAPHQL_ERROR', message: 'caído' });
  });
});

describe('errorMessages', () => {
  it('entrega título y descripción por código, más el detalle del servidor', () => {
    expect(getErrorMessage({ code: 'UNAUTHORIZED', message: 'sin token' })).toEqual({ ...ERROR_MESSAGES.UNAUTHORIZED, detail: 'sin token' });
  });

  it('usa el mensaje genérico para códigos desconocidos o sin error', () => {
    expect(getErrorMessage({ code: 'RARO' }).title).toBe(ERROR_MESSAGES.UNKNOWN.title);
    expect(getErrorMessage(undefined)).toEqual({ ...ERROR_MESSAGES.UNKNOWN, detail: null });
  });
});
