import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { fetchBooksByGenre } from '../features/books/booksSlice';
import { selectGenreBooksEntry } from '../features/books/booksSelectors';
import { useAutoFetch } from './useAutoFetch';

/** Libros del género indicado (GraphQL, cacheado por género). Sin género no se pide nada. */
export function useBooksByGenre(genre) {
  const retry = useAutoFetch(
    useCallback((force) => fetchBooksByGenre({ genre, force }), [genre]),
    Boolean(genre),
  );
  const { status, error, data } = useSelector((state) => selectGenreBooksEntry(state, genre));
  return { status, error, result: data, retry };
}
