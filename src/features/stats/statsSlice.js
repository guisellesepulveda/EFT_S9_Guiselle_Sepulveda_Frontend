import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { getStats } from '../../services/statsService';
import { addEntryCases, createEntry, runService, shouldFetch } from '../asyncEntry';
import { pluralize } from '../../utils/pluralize';

/** Resumen de la biblioteca (REST GET /api/stats). */
export const fetchStats = createAsyncThunk(
  'stats/fetch',
  runService((_arg, signal) => getStats({ signal })),
  { condition: (arg, { getState }) => shouldFetch(getState().stats, arg?.force) },
);

const statsSlice = createSlice({
  name: 'stats',
  initialState: createEntry(),
  reducers: {},
  extraReducers: (builder) => addEntryCases(builder, fetchStats, (state) => state),
});

export const selectStatsEntry = (state) => state.stats;

/** Tarjetas del inicio. Mientras no hay datos, value es null (la UI muestra skeleton, nunca un 0 engañoso). */
export const selectStatCards = createSelector([(state) => state.stats.data], (stats) => [
  {
    id: 'books',
    label: 'Libros en catálogo',
    value: stats?.totalBooks ?? null,
    hint: stats ? `${pluralize(stats.totalCopies, 'copia')} en total` : null,
  },
  {
    id: 'borrowed',
    label: 'Copias prestadas',
    value: stats?.borrowedCopies ?? null,
    hint: stats ? `${pluralize(stats.availableCopies, 'copia disponible', 'copias disponibles')}` : null,
  },
  {
    id: 'overdue',
    label: 'Préstamos atrasados',
    value: stats?.overdueLoans ?? null,
    hint: stats ? 'Con fecha de devolución vencida' : null,
    tone: 'alerta',
  },
  {
    id: 'users',
    label: 'Usuarios activos',
    value: stats?.activeUsers ?? null,
    hint: stats ? `de ${pluralize(stats.totalUsers, 'usuario registrado', 'usuarios registrados')}` : null,
  },
]);

export default statsSlice.reducer;
