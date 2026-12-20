import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { fetchUserById } from '../features/users/usersSlice';
import { selectUserDetail, selectUserEntry } from '../features/users/usersSelectors';
import { useAutoFetch } from './useAutoFetch';

/** Detalle de un usuario por id (REST); expone NOT_FOUND/BAD_REQUEST como error tipado. */
export function useUser(id) {
  const retry = useAutoFetch(useCallback((force) => fetchUserById({ id, force }), [id]));
  const { status, error } = useSelector((state) => selectUserEntry(state, id));
  const user = useSelector((state) => selectUserDetail(state, id));
  return { status, error, user, retry };
}
