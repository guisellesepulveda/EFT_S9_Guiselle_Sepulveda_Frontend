import { setupStore } from '../../app/store';
import { fetchGenres, selectGenreOptions } from '../genres/genresSlice';
import { fetchStats, selectStatCards } from '../stats/statsSlice';
import { getStats } from '../../mocks/db';
import { FECHA_REFERENCIA } from '../../mocks/data/reference';
import { pluralize } from '../../utils/pluralize';
import { trackRequests } from '../../test-utils/renderWithProviders';

describe('genresSlice', () => {
  it('carga los géneros una sola vez y los ordena alfabéticamente en el selector', async () => {
    const requests = trackRequests();
    const store = setupStore();
    expect(selectGenreOptions(store.getState())).toEqual([]);
    await store.dispatch(fetchGenres());
    await store.dispatch(fetchGenres());
    expect(requests).toHaveLength(1);
    const names = selectGenreOptions(store.getState()).map((genre) => genre.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'es')));
  });
});

describe('statsSlice', () => {
  it('sin datos, las tarjetas tienen value null (cargando), nunca 0', () => {
    const cards = selectStatCards(setupStore().getState());
    expect(cards).toHaveLength(4);
    expect(cards.every((card) => card.value === null && card.hint === null)).toBe(true);
  });

  it('con datos, las tarjetas muestran los totales del backend', async () => {
    const store = setupStore();
    await store.dispatch(fetchStats());
    await store.dispatch(fetchStats());
    const stats = getStats(FECHA_REFERENCIA);
    const cards = selectStatCards(store.getState());
    expect(cards.map((card) => card.value)).toEqual([stats.totalBooks, stats.borrowedCopies, stats.overdueLoans, stats.activeUsers]);
    expect(cards[0].hint).toBe(`${pluralize(stats.totalCopies, 'copia')} en total`);
    expect(cards.find((card) => card.id === 'overdue').tone).toBe('alerta');
  });
});
