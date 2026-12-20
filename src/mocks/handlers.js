import { graphql, http, HttpResponse } from 'msw';
import {
  findBook,
  findBooksByGenre,
  findUserWithLoans,
  getStats,
  listGenres,
  listUsersWithLoans,
  MAX_BOOKS_PER_GENRE,
} from './db';
import { createScenarioController } from './scenarios';
import { toISODate } from '../utils/clock';

/**
 * Handlers MSW compartidos por el navegador (worker), Jest (setupServer) y Cypress (bridge cy.intercept).
 * REST bajo /api y GraphQL fijado a endpoint + método con graphql.link('/graphql') (POST).
 */
const library = graphql.link('/graphql');
const USER_ID_PATTERN = /^u\d+$/;

const HTTP_ERROR_CODES = { 400: 'BAD_REQUEST', 401: 'UNAUTHORIZED', 404: 'NOT_FOUND', 500: 'SERVER_ERROR' };
const SIMULATED_MESSAGES = {
  400: 'Solicitud inválida (escenario simulado).',
  401: 'Credenciales requeridas (escenario simulado).',
  404: 'Recurso no encontrado (escenario simulado).',
  500: 'Error interno del servidor (escenario simulado).',
};

function restError(status, message) {
  return HttpResponse.json({ error: { code: HTTP_ERROR_CODES[status], message } }, { status });
}

function graphqlError(message, code) {
  return HttpResponse.json({ data: null, errors: [{ message, extensions: { code } }] });
}

function simulatedResponse(scenario) {
  if (scenario === 'network') return HttpResponse.error();
  if (scenario === 'graphql-error') {
    return graphqlError('Error simulado del servidor GraphQL.', 'INTERNAL_SERVER_ERROR');
  }
  return restError(Number(scenario), SIMULATED_MESSAGES[scenario]);
}

/**
 * @param {object} [options]
 * @param {() => string} [options.today] fecha "hoy" 'YYYY-MM-DD' (por defecto, la del reloj inyectable)
 * @param {string|null} [options.scenario] escenario de error de desarrollo (ver scenarios.js)
 * @param {() => number} [options.scenarioClock] reloj en ms del escenario (inyectable en tests)
 */
export function createHandlers({ today = () => toISODate(), scenario = null, scenarioClock } = {}) {
  const controller = createScenarioController(scenario, { now: scenarioClock });
  const simulate = (operationKey, kind) => {
    const active = controller.consume(operationKey, kind);
    return active ? simulatedResponse(active) : null;
  };

  return [
    http.get('/api/users', () => simulate('GET /api/users', 'rest') ?? HttpResponse.json({ data: listUsersWithLoans() })),

    http.get('/api/users/:id', ({ params }) => {
      const simulated = simulate('GET /api/users/:id', 'rest');
      if (simulated) return simulated;
      if (!USER_ID_PATTERN.test(params.id)) {
        return restError(400, `El identificador "${params.id}" no tiene un formato válido.`);
      }
      const user = findUserWithLoans(params.id);
      if (!user) return restError(404, `No existe un usuario con id "${params.id}".`);
      return HttpResponse.json({ data: user });
    }),

    http.get('/api/genres', () => simulate('GET /api/genres', 'rest') ?? HttpResponse.json({ data: listGenres() })),

    http.get('/api/stats', () => simulate('GET /api/stats', 'rest') ?? HttpResponse.json({ data: getStats(today()) })),

    library.query('BooksByGenre', ({ variables }) => {
      const simulated = simulate('BooksByGenre', 'graphql');
      if (simulated) return simulated;
      const { genre, limit = MAX_BOOKS_PER_GENRE } = variables;
      if (!Number.isInteger(limit) || limit < 1 || limit > MAX_BOOKS_PER_GENRE) {
        return graphqlError(`El argumento "limit" debe ser un entero entre 1 y ${MAX_BOOKS_PER_GENRE}.`, 'BAD_USER_INPUT');
      }
      const result = findBooksByGenre(genre, limit);
      if (!result) return graphqlError(`No existe el género "${genre}".`, 'NOT_FOUND');
      return HttpResponse.json({ data: { booksByGenre: result } });
    }),

    library.query('Book', ({ variables }) => {
      const simulated = simulate('Book', 'graphql');
      if (simulated) return simulated;
      const book = findBook(variables.id);
      if (!book) return graphqlError(`No existe un libro con id "${variables.id}".`, 'NOT_FOUND');
      return HttpResponse.json({ data: { book } });
    }),
  ];
}

/** Handlers sin escenario: los usan Jest y Cypress. */
export const handlers = createHandlers();
