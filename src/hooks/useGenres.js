import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { fetchGenres, selectGenreOptions, selectGenresEntry } from '../features/genres/genresSlice';
import { useAutoFetch } from './useAutoFetch';

/** Géneros disponibles para el filtro. */
export function useGenres() {
  const retry = useAutoFetch(useCallback((force) => fetchGenres({ force }), []));
  const { status, error } = useSelector(selectGenresEntry);
  const genres = useSelector(selectGenreOptions);
  return { status, error, genres, retry };
}
