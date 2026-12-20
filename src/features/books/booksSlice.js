import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getBookById, getBooksByGenre } from '../../services/booksService';
import { addKeyedEntryCases, runService, shouldFetch } from '../asyncEntry';

/** Libros de un género (GraphQL BooksByGenre). Se cachean por género: no se vuelve a pedir uno ya cargado. */
export const fetchBooksByGenre = createAsyncThunk(
  'books/fetchByGenre',
  runService(({ genre }, signal) => getBooksByGenre({ genre }, { signal })),
  { condition: ({ genre, force }, { getState }) => shouldFetch(getState().books.byGenre[genre], force) },
);

/** Detalle de un libro (GraphQL Book). */
export const fetchBookById = createAsyncThunk(
  'books/fetchById',
  runService(({ id }, signal) => getBookById(id, { signal })),
  { condition: ({ id, force }, { getState }) => shouldFetch(getState().books.detailById[id], force) },
);

const booksSlice = createSlice({
  name: 'books',
  initialState: { byGenre: {}, detailById: {} },
  reducers: {},
  extraReducers: (builder) => {
    addKeyedEntryCases(builder, fetchBooksByGenre, (state) => state.byGenre, (arg) => arg.genre);
    addKeyedEntryCases(builder, fetchBookById, (state) => state.detailById, (arg) => arg.id);
  },
});

export default booksSlice.reducer;
