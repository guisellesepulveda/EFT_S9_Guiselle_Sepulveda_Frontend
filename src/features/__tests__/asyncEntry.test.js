import { createEntry, markFulfilled, markPending, markRejected, shouldFetch, STATUS } from '../asyncEntry';

const action = (requestId, extra = {}) => ({ meta: { requestId, ...extra.meta }, payload: extra.payload, error: extra.error });

describe('asyncEntry', () => {
  it('shouldFetch omite lo ya cargado salvo force', () => {
    expect(shouldFetch(undefined)).toBe(true);
    expect(shouldFetch({ status: STATUS.FAILED })).toBe(true);
    expect(shouldFetch({ status: STATUS.SUCCEEDED })).toBe(false);
    expect(shouldFetch({ status: STATUS.SUCCEEDED }, true)).toBe(true);
  });

  it('una respuesta obsoleta (otro requestId) no sobrescribe la petición vigente', () => {
    const entry = createEntry();
    markPending(entry, action('A'));
    markPending(entry, action('B'));
    markFulfilled(entry, action('A', { payload: 'viejo' }));
    markRejected(entry, action('A', { payload: { code: 'X' } }));
    expect(entry).toEqual({ status: STATUS.LOADING, data: null, error: null, requestId: 'B' });
    markFulfilled(entry, action('B', { payload: 'nuevo' }));
    expect(entry).toEqual({ status: STATUS.SUCCEEDED, data: 'nuevo', error: null, requestId: null });
  });

  it('una cancelación conserva los datos previos y vuelve a succeeded', () => {
    const entry = { ...createEntry(), status: STATUS.SUCCEEDED, data: ['previo'] };
    markPending(entry, action('C'));
    markRejected(entry, action('C', { meta: { aborted: true } }));
    expect(entry).toEqual({ status: STATUS.SUCCEEDED, data: ['previo'], error: null, requestId: null });
  });

  it('un rechazo sin payload serializa action.error', () => {
    const entry = createEntry();
    markPending(entry, action('D'));
    markRejected(entry, action('D', { error: { message: 'inesperado' } }));
    expect(entry.status).toBe(STATUS.FAILED);
    expect(entry.error).toMatchObject({ code: 'UNKNOWN', message: 'inesperado' });
  });
});
