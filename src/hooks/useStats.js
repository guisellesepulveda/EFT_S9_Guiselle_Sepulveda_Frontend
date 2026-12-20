import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { fetchStats, selectStatCards, selectStatsEntry } from '../features/stats/statsSlice';
import { useAutoFetch } from './useAutoFetch';

/** Resumen del inicio: tarjetas (value null mientras carga) + estado y reintento. */
export function useStats() {
  const retry = useAutoFetch(useCallback((force) => fetchStats({ force }), []));
  const { status, error } = useSelector(selectStatsEntry);
  const cards = useSelector(selectStatCards);
  return { status, error, cards, retry };
}
