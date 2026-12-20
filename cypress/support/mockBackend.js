import { getResponse } from 'msw';
import { createHandlers } from '../../src/mocks/handlers';
import { FECHA_REFERENCIA } from '../../src/mocks/data/reference';

/**
 * Backend mock para Cypress con LOS MISMOS handlers MSW de la app.
 * Un Service Worker responde antes de llegar a la red y cy.intercept no lo vería; por eso en Cypress
 * la app no registra el worker (src/bootstrap.js) y cada petición se resuelve aquí con getResponse()
 * de MSW. Así las pruebas pueden observar request/response reales con aliases y cy.wait.
 */
const handlers = createHandlers({ today: () => FECHA_REFERENCIA });

async function replyWithMsw(req) {
  const hasBody = req.method !== 'GET' && req.body !== undefined;
  const request = new Request(req.url, {
    method: req.method,
    headers: { 'Content-Type': 'application/json' },
    body: hasBody ? (typeof req.body === 'string' ? req.body : JSON.stringify(req.body)) : undefined,
  });
  const response = await getResponse(handlers, request);
  if (!response) {
    req.reply({ statusCode: 501, body: { error: { message: `Sin handler para ${req.method} ${req.url}` } } });
    return;
  }
  if (response.type === 'error') {
    req.destroy();
    return;
  }
  req.reply({
    statusCode: response.status,
    headers: { 'content-type': response.headers.get('content-type') ?? 'application/json' },
    body: await response.text(),
  });
}

Cypress.Commands.add('mockBackend', () => {
  cy.intercept({ method: 'GET', url: '/api/**' }, replyWithMsw);
  cy.intercept({ method: 'POST', url: '/graphql' }, replyWithMsw);
});
