import { createEntry } from '../asyncEntry';

const EMPTY_ENTRY = Object.freeze(createEntry());

/** Entrada cacheada de un género (idle si aún no se pide). */
export const selectGenreBooksEntry = (state, genre) => state.books.byGenre[genre] ?? EMPTY_ENTRY;

/** Entrada del detalle de un libro. */
export const selectBookEntry = (state, id) => state.books.detailById[id] ?? EMPTY_ENTRY;
