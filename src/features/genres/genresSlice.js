import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { getGenres } from '../../services/genresService';
import { addEntryCases, createEntry, runService, shouldFetch } from '../asyncEntry';

/** Géneros con cantidad de libros (REST GET /api/genres). */
export const fetchGenres = createAsyncThunk(
  'genres/fetchAll',
  runService((_arg, signal) => getGenres({ signal })),
  { condition: (arg, { getState }) => shouldFetch(getState().genres, arg?.force) },
);

const genresSlice = createSlice({
  name: 'genres',
  initialState: createEntry(),
  reducers: {},
  extraReducers: (builder) => addEntryCases(builder, fetchGenres, (state) => state),
});

export const selectGenresEntry = (state) => state.genres;

/** Opciones del selector de género, ordenadas alfabéticamente. */
export const selectGenreOptions = createSelector([(state) => state.genres.data], (genres) =>
  [...(genres ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'es')),
);

export default genresSlice.reducer;
