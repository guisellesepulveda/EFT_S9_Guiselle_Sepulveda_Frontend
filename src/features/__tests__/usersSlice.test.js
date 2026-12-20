import { waitFor } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { setupStore } from '../../app/store';
import { fetchUserById, fetchUsers } from '../users/usersSlice';
import { selectUserDetail, selectUserEntry, selectUsersWithLoans, withLoanSummary } from '../users/usersSelectors';
import { createEntry } from '../asyncEntry';
import { listUsersWithLoans } from '../../mocks/db';
import { getLoanStatus, LOAN_STATUS } from '../../utils/loanStatus';
import { trackRequests } from '../../test-utils/renderWithProviders';

describe('usersSlice', () => {
  it('fetchUsers pasa por loading y guarda los usuarios al completarse', async () => {
    const store = setupStore();
    const promise = store.dispatch(fetchUsers());
    expect(store.getState().users.list.status).toBe('loading');
    await promise;
    expect(store.getState().users.list).toMatchObject({ status: 'succeeded', data: listUsersWithLoans(), error: null });
  });

  it('condition evita repetir la petición si ya está cargada, salvo force', async () => {
    const requests = trackRequests();
    const store = setupStore();
    await store.dispatch(fetchUsers());
    await store.dispatch(fetchUsers());
    expect(requests).toHaveLength(1);
    await store.dispatch(fetchUsers({ force: true }));
    expect(requests).toHaveLength(2);
  });

  it('un error HTTP queda guardado como error serializable', async () => {
    server.use(http.get('/api/users', () => HttpResponse.json({ error: { message: 'caído' } }, { status: 500 })));
    const store = setupStore();
    await store.dispatch(fetchUsers());
    expect(store.getState().users.list).toMatchObject({
      status: 'failed',
      error: { code: 'SERVER_ERROR', status: 500, message: 'caído' },
    });
    expect(() => JSON.stringify(store.getState())).not.toThrow();
  });

  it('al cancelar, el AbortSignal llega abortado al fetch y el estado no cambia', async () => {
    let signal;
    server.use(
      http.get('/api/users', async ({ request }) => {
        signal = request.signal;
        await delay('infinite');
      }),
    );
    const store = setupStore();
    const promise = store.dispatch(fetchUsers());
    await waitFor(() => expect(signal).toBeDefined());
    promise.abort();
    const action = await promise;
    expect(action.meta.aborted).toBe(true);
    expect(signal.aborted).toBe(true);
    expect(store.getState().users.list).toEqual(createEntry());
  });

  it('fetchUserById guarda el detalle por id y el 404 como NOT_FOUND', async () => {
    const store = setupStore();
    await store.dispatch(fetchUserById({ id: 'u01' }));
    await store.dispatch(fetchUserById({ id: 'u99' }));
    expect(selectUserEntry(store.getState(), 'u01').status).toBe('succeeded');
    expect(selectUserEntry(store.getState(), 'u99').error).toMatchObject({ code: 'NOT_FOUND', status: 404 });
    expect(selectUserEntry(store.getState(), 'u50')).toEqual(createEntry());
  });
});

describe('usersSelectors', () => {
  it('withLoanSummary calcula el estado de cada préstamo y los totales', () => {
    const user = listUsersWithLoans().find((item) => item.id === 'u01');
    const summary = withLoanSummary(user);
    const statuses = user.loans.map((loan) => getLoanStatus(loan));
    expect(summary.loans.map((loan) => loan.status)).toEqual(statuses);
    expect(summary.activeCount).toBe(statuses.filter((status) => status === LOAN_STATUS.ACTIVE).length);
    expect(summary.overdueCount).toBe(statuses.filter((status) => status === LOAN_STATUS.OVERDUE).length);
    expect(summary.returnedCount).toBe(statuses.filter((status) => status === LOAN_STATUS.RETURNED).length);
  });

  it('selectUsersWithLoans está memoizado y devuelve [] sin datos', async () => {
    const store = setupStore();
    expect(selectUsersWithLoans(store.getState())).toEqual([]);
    await store.dispatch(fetchUsers());
    const first = selectUsersWithLoans(store.getState());
    expect(selectUsersWithLoans(store.getState())).toBe(first);
  });

  it('selectUserDetail devuelve null si el usuario no está cargado', () => {
    expect(selectUserDetail(setupStore().getState(), 'u01')).toBeNull();
  });
});
