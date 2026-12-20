import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

export const GENRE_PARAM = 'genero';

/**
 * El género seleccionado vive SOLO en la URL (?genero=), no se duplica en Redux.
 * Devuelve [genero, setGenero]; un valor vacío elimina el parámetro.
 */
export function useGenreParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const genre = searchParams.get(GENRE_PARAM) ?? '';

  const setGenre = useCallback(
    (value) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(GENRE_PARAM, value);
        else next.delete(GENRE_PARAM);
        return next;
      });
    },
    [setSearchParams],
  );

  return [genre, setGenre];
}
