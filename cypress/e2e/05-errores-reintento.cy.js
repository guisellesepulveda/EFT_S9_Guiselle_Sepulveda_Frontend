import { ERROR_MESSAGES } from '../../src/services/errorMessages';
import { listGenres, listUsersWithLoans } from '../../src/mocks/db';

const users = listUsersWithLoans();
const genre = listGenres()[0];

const HTTP_CASES = [
  [400, 'BAD_REQUEST'],
  [401, 'UNAUTHORIZED'],
  [404, 'NOT_FOUND'],
  [500, 'SERVER_ERROR'],
];

describe('Errores visibles y "Reintentar"', () => {
  HTTP_CASES.forEach(([statusCode, code]) => {
    it(`REST ${statusCode}: muestra "${ERROR_MESSAGES[code].title}" y se recupera al reintentar`, () => {
      cy.intercept({ method: 'GET', url: '/api/users', times: 1 }, { statusCode, body: { error: { code, message: `Simulado ${statusCode}` } } }).as(
        'usersError',
      );
      cy.visitApp('/usuarios');
      cy.wait('@usersError').its('response.statusCode').should('eq', statusCode);
      cy.get('[role="alert"]').should('contain.text', ERROR_MESSAGES[code].title).and('contain.text', `Simulado ${statusCode}`);
      cy.contains('button', 'Reintentar').click();
      cy.get('ul[aria-label="Usuarios"] > li').should('have.length', users.length);
      cy.get('[role="alert"]').should('not.exist');
    });
  });

  // Chromium reintenta por sí solo un GET cuyo socket se corta; por eso la red "cae" hasta pulsar Reintentar.
  it('error de red en REST: muestra "Sin conexión" y se recupera al reintentar', () => {
    let networkDown = true;
    cy.intercept('GET', '/api/stats', (req) => {
      if (networkDown) req.destroy();
    });
    cy.visitApp('/');
    cy.get('[role="alert"]').should('contain.text', ERROR_MESSAGES.NETWORK_ERROR.title);
    cy.then(() => {
      networkDown = false;
    });
    cy.contains('button', 'Reintentar').click();
    cy.contains('dt', 'Libros en catálogo').next('dd').should('not.contain.text', 'Cargando');
    cy.get('[role="alert"]').should('not.exist');
  });

  it('error de red en GraphQL: también se informa y se puede reintentar', () => {
    let networkDown = true;
    cy.intercept('POST', '/graphql', (req) => {
      if (networkDown) req.destroy();
    });
    cy.visitApp('/libros/b02');
    cy.get('[role="alert"]').should('contain.text', ERROR_MESSAGES.NETWORK_ERROR.title);
    cy.then(() => {
      networkDown = false;
    });
    cy.contains('button', 'Reintentar').click();
    cy.get('h1').should('not.be.empty');
    cy.get('[role="alert"]').should('not.exist');
  });

  it('error GraphQL (array errors): nunca se ignora y se recupera al reintentar', () => {
    cy.intercept(
      { method: 'POST', url: '/graphql', times: 1 },
      { body: { data: null, errors: [{ message: 'Servicio de catálogo caído', extensions: { code: 'INTERNAL_SERVER_ERROR' } }] } },
    ).as('gqlError');
    cy.visitApp(`/libros?genero=${genre.id}`);
    cy.wait('@gqlError').its('response.body.errors').should('have.length', 1);
    cy.get('[role="alert"]').should('contain.text', ERROR_MESSAGES.GRAPHQL_ERROR.title).and('contain.text', 'Servicio de catálogo caído');
    cy.contains('button', 'Reintentar').click();
    cy.get(`ul[aria-label="Libros de ${genre.name}"]`).should('exist');
  });

  it('error 500 en GraphQL Book con reintento exitoso', () => {
    cy.intercept({ method: 'POST', url: '/graphql', times: 1 }, { statusCode: 500, body: {} });
    cy.visitApp('/libros/b01');
    cy.get('[role="alert"]').should('contain.text', ERROR_MESSAGES.SERVER_ERROR.title);
    cy.contains('button', 'Reintentar').click();
    cy.get('h1').should('not.be.empty');
    cy.get('[role="alert"]').should('not.exist');
  });

  it('un fallo al cargar géneros se informa en el filtro con su propio reintento', () => {
    cy.intercept({ method: 'GET', url: '/api/genres', times: 1 }, { statusCode: 401, body: {} });
    cy.visitApp('/libros');
    cy.get('[role="alert"]').should('contain.text', ERROR_MESSAGES.UNAUTHORIZED.title);
    cy.get('#filtro-genero').should('be.disabled');
    cy.contains('button', 'Reintentar').click();
    cy.get('#filtro-genero').should('be.enabled');
  });
});
