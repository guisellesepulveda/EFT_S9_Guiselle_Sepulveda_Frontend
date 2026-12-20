import '@cypress/code-coverage/support';
import './mockBackend';
import './commands';

// Cada test parte con el backend mock registrado: los specs son independientes entre sí.
beforeEach(() => {
  cy.mockBackend();
});
