import { graphqlRequest } from './graphqlClient';
import { BOOK_QUERY, BOOKS_BY_GENRE_QUERY } from './queries';

/** Máximo de libros por género (el backend valida el argumento limit). */
export const BOOKS_PER_GENRE_LIMIT = 10;

/** GraphQL BooksByGenre → { genre, total, limit, books[] }. */
export async function getBooksByGenre({ genre, limit = BOOKS_PER_GENRE_LIMIT }, { signal } = {}) {
  const data = await graphqlRequest({
    query: BOOKS_BY_GENRE_QUERY,
    operationName: 'BooksByGenre',
    variables: { genre, limit },
    signal,
  });
  return data.booksByGenre;
}

/** GraphQL Book → detalle del libro con copias y prestatarios actuales. */
export async function getBookById(id, { signal } = {}) {
  const data = await graphqlRequest({ query: BOOK_QUERY, operationName: 'Book', variables: { id }, signal });
  return data.book;
}
