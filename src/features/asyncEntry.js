import { toSerializableError } from '../services/http';

/**
 * Utilidades compartidas por todos los slices para manejar una "entrada" asíncrona:
 * { status: 'idle' | 'loading' | 'succeeded' | 'failed', data, error, requestId }.
 * Solo se aplica la respuesta de la petición vigente (requestId) → las obsoletas se descartan.
 */
export const STATUS = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
});

export function createEntry() {
  return { status: STATUS.IDLE, data: null, error: null, requestId: null };
}

/** condition de createAsyncThunk: no repite lo ya cargado, salvo reintento explícito (force). */
export function shouldFetch(entry, force = false) {
  return force || entry?.status !== STATUS.SUCCEEDED;
}

/** payloadCreator genérico: pasa el AbortSignal al servicio y serializa el error. */
export function runService(service) {
  return async (arg, { signal, rejectWithValue }) => {
    try {
      return await service(arg, signal);
    } catch (error) {
      return rejectWithValue(toSerializableError(error));
    }
  };
}

export function markPending(entry, action) {
  entry.status = STATUS.LOADING;
  entry.error = null;
  entry.requestId = action.meta.requestId;
}

export function markFulfilled(entry, action) {
  if (entry.requestId !== action.meta.requestId) return;
  entry.status = STATUS.SUCCEEDED;
  entry.data = action.payload;
  entry.requestId = null;
}

export function markRejected(entry, action) {
  if (entry.requestId !== action.meta.requestId) return;
  entry.requestId = null;
  if (action.meta.aborted) {
    // Cancelada (desmontaje o cambio de filtro): se vuelve al estado previo sin tocar los datos.
    entry.status = entry.data === null ? STATUS.IDLE : STATUS.SUCCEEDED;
    return;
  }
  entry.status = STATUS.FAILED;
  entry.error = action.payload ?? toSerializableError(action.error);
}

/** Registra pending/fulfilled/rejected de un thunk sobre una entrada única. */
export function addEntryCases(builder, thunk, selectEntry) {
  builder
    .addCase(thunk.pending, (state, action) => markPending(selectEntry(state), action))
    .addCase(thunk.fulfilled, (state, action) => markFulfilled(selectEntry(state), action))
    .addCase(thunk.rejected, (state, action) => markRejected(selectEntry(state), action));
}

/** Igual que addEntryCases, pero para un diccionario de entradas indexado por una clave (id, género). */
export function addKeyedEntryCases(builder, thunk, selectMap, getKey) {
  builder
    .addCase(thunk.pending, (state, action) => {
      const map = selectMap(state);
      const key = getKey(action.meta.arg);
      map[key] ??= createEntry();
      markPending(map[key], action);
    })
    .addCase(thunk.fulfilled, (state, action) => {
      markFulfilled(selectMap(state)[getKey(action.meta.arg)], action);
    })
    .addCase(thunk.rejected, (state, action) => {
      const entry = selectMap(state)[getKey(action.meta.arg)];
      if (entry) markRejected(entry, action);
    });
}
