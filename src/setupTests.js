import '@testing-library/jest-dom';
import { server } from './mocks/server';
import { clock } from './utils/clock';
import { referenceNow } from './mocks/data/reference';

// MSW intercepta fetch con los mismos handlers del navegador. Cualquier petición sin handler falla el test.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// "Hoy" fijo y determinista para calcular estados de préstamo.
beforeEach(() => {
  jest.spyOn(clock, 'now').mockImplementation(() => referenceNow());
});

// Limpieza: handlers agregados con server.use, listeners de eventos y espías.
afterEach(() => {
  server.resetHandlers();
  server.events.removeAllListeners();
  jest.restoreAllMocks();
});

afterAll(() => server.close());
