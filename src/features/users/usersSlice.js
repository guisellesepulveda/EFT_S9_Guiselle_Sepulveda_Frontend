import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getUserById, getUsers } from '../../services/usersService';
import { addEntryCases, addKeyedEntryCases, createEntry, runService, shouldFetch } from '../asyncEntry';

/** Listado de usuarios con préstamos (REST GET /api/users). */
export const fetchUsers = createAsyncThunk(
  'users/fetchAll',
  runService((_arg, signal) => getUsers({ signal })),
  { condition: (arg, { getState }) => shouldFetch(getState().users.list, arg?.force) },
);

/** Detalle de un usuario (REST GET /api/users/:id). */
export const fetchUserById = createAsyncThunk(
  'users/fetchById',
  runService(({ id }, signal) => getUserById(id, { signal })),
  { condition: ({ id, force }, { getState }) => shouldFetch(getState().users.detailById[id], force) },
);

const usersSlice = createSlice({
  name: 'users',
  initialState: { list: createEntry(), detailById: {} },
  reducers: {},
  extraReducers: (builder) => {
    addEntryCases(builder, fetchUsers, (state) => state.list);
    addKeyedEntryCases(builder, fetchUserById, (state) => state.detailById, (arg) => arg.id);
  },
});

export default usersSlice.reducer;
