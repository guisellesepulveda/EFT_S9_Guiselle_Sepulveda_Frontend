import { combineReducers, configureStore } from '@reduxjs/toolkit';
import usersReducer from '../features/users/usersSlice';
import booksReducer from '../features/books/booksSlice';
import genresReducer from '../features/genres/genresSlice';
import statsReducer from '../features/stats/statsSlice';
import { env } from '../config/env';

export const rootReducer = combineReducers({
  users: usersReducer,
  books: booksReducer,
  genres: genresReducer,
  stats: statsReducer,
});

/** Crea el store (la app crea uno en main.jsx; cada test crea el suyo con preloadedState). */
export function setupStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    devTools: env.isDev,
  });
}
