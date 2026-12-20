import { useCallback, useEffect } from 'react';
import { useDispatch } from 'react-redux';

/**
 * Despacha `makeAction(false)` al montar (o al cambiar sus dependencias) y aborta la petición
 * en el cleanup: así se cancelan las peticiones obsoletas (AbortSignal → fetch).
 * Devuelve `retry`, que despacha `makeAction(true)` (force: ignora la caché).
 * @param {(force: boolean) => any} makeAction creador memoizado con useCallback
 * @param {boolean} [enabled]
 */
export function useAutoFetch(makeAction, enabled = true) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!enabled) return undefined;
    const promise = dispatch(makeAction(false));
    return () => promise.abort();
  }, [dispatch, makeAction, enabled]);

  return useCallback(() => dispatch(makeAction(true)), [dispatch, makeAction]);
}
