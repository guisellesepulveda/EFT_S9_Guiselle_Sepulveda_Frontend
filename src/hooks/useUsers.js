import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { fetchUsers } from '../features/users/usersSlice';
import { selectUsersEntry, selectUsersWithLoans } from '../features/users/usersSelectors';
import { useAutoFetch } from './useAutoFetch';

/** Usuarios con préstamos (estado calculado) + estado de carga y reintento. */
export function useUsers() {
  const retry = useAutoFetch(useCallback((force) => fetchUsers({ force }), []));
  const { status, error } = useSelector(selectUsersEntry);
  const users = useSelector(selectUsersWithLoans);
  return { status, error, users, retry };
}
