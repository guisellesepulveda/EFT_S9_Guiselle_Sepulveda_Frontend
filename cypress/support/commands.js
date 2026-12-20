import { referenceNow } from '../../src/mocks/data/reference';

/** Fija "hoy" en la fecha de referencia de los datos (solo Date) y visita la ruta. */
Cypress.Commands.add('visitApp', (path) => {
  cy.clock(referenceNow().getTime(), ['Date']);
  cy.visit(path);
});

/** Alias para cada operación GraphQL según su operationName. */
Cypress.Commands.add('aliasGraphql', () => {
  cy.intercept('POST', '/graphql', (req) => {
    if (req.body.operationName === 'BooksByGenre') req.alias = 'gqlBooksByGenre';
    if (req.body.operationName === 'Book') req.alias = 'gqlBook';
  });
});

/** Verifica el h1 de la página. */
Cypress.Commands.add('findHeading', (text) => {
  cy.get('h1').should('contain.text', text);
});
