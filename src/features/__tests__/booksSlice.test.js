import { waitFor } from '@testing-library/react';
import { delay, graphql, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { setupStore } from '../../app/store';
import { fetchBookById, fetchBooksByGenre } from '../books/booksSlice';
import { selectBookEntry, selectGenreBooksEntry } from '../books/booksSelectors';
import { createEntry } from '../asyncEntry';
import { findBooksByGenre } from '../../mocks/db';
import { trackRequests } from '../../test-utils/renderWithProviders';

describe('booksSlice', () => {
  it('cachea los libros por género: un género ya cargado no se vuelve a pedir', async () => {
    const requests = trackRequests();
    const store = setupStore();
    await store.dispatch(fetchBooksByGenre({ genre: 'fantasia' }));
    await store.dispatch(fetchBooksByGenre({ genre: 'poesia' }));
    await store.dispatch(fetchBooksByGenre({ genre: 'fantasia' }));
    expect(requests).toHaveLength(2);
    expect(selectGenreBooksEntry(store.getState(), 'fantasia').data).toEqual(findBooksByGenre('fantasia', 10));
    expect(Object.keys(store.getState().books.byGenre)).toEqual(['fantasia', 'poesia']);
  });

  it('el reintento (force) vuelve a pedir un género cargado', async () => {
    const requests = trackRequests();
    const store = setupStore();
    await store.dispatch(fetchBooksByGenre({ genre: 'historia' }));
    await store.dispatch(fetchBooksByGenre({ genre: 'historia', force: true }));
    expect(requests).toHaveLength(2);
  });

  it('un error GraphQL deja el género en failed con el código mapeado', async () => {
    server.use(
      graphql.link('/graphql').query('BooksByGenre', () =>
        HttpResponse.json({ data: null, errors: [{ message: 'sin servicio', extensions: { code: 'INTERNAL_SERVER_ERROR' } }] }),
      ),
    );
    const store = setupStore();
    await store.dispatch(fetchBooksByGenre({ genre: 'misterio' }));
    expect(selectGenreBooksEntry(store.getState(), 'misterio')).toMatchObject({
      status: 'failed',
      error: { code: 'GRAPHQL_ERROR', message: 'sin servicio' },
    });
  });

  it('cambiar de género cancela la petición anterior sin alterar su entrada', async () => {
    let signal;
    server.use(
      graphql.link('/graphql').query('BooksByGenre', async ({ request }) => {
        signal = request.signal;
        await delay('infinite');
      }),
    );
    const store = setupStore();
    const promise = store.dispatch(fetchBooksByGenre({ genre: 'infantil' }));
    await waitFor(() => expect(signal).toBeDefined());
    promise.abort();
    await promise;
    expect(signal.aborted).toBe(true);
    expect(selectGenreBooksEntry(store.getState(), 'infantil')).toEqual(createEntry());
  });

  it('fetchBookById guarda el detalle o NOT_FOUND', async () => {
    const store = setupStore();
    await store.dispatch(fetchBookById({ id: 'b01' }));
    await store.dispatch(fetchBookById({ id: 'b99' }));
    expect(selectBookEntry(store.getState(), 'b01').data.id).toBe('b01');
    expect(selectBookEntry(store.getState(), 'b99').error.code).toBe('NOT_FOUND');
    expect(selectBookEntry(store.getState(), 'b77')).toEqual(createEntry());
  });

  it('un rechazo cancelado de una entrada inexistente se ignora', () => {
    const store = setupStore();
    store.dispatch({ type: fetchBookById.rejected.type, meta: { arg: { id: 'zz' }, requestId: 'r', aborted: true } });
    expect(store.getState().books.detailById).toEqual({});
  });
});
