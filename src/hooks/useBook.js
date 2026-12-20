import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { fetchBookById } from '../features/books/booksSlice';
import { selectBookEntry } from '../features/books/booksSelectors';
import { useAutoFetch } from './useAutoFetch';

/** Detalle de un libro por id (GraphQL). */
export function useBook(id) {
  const retry = useAutoFetch(useCallback((force) => fetchBookById({ id, force }), [id]));
  const { status, error, data } = useSelector((state) => selectBookEntry(state, id));
  return { status, error, book: data, retry };
}
