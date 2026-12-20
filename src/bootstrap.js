import { env } from './config/env';
import { resolveScenario } from './mocks/scenarios';

/**
 * Arranca el backend mock antes de montar la app.
 * - En Cypress no se registra el Service Worker: el backend lo sirve cy.intercept con los MISMOS
 *   handlers (ver cypress/support/mockBackend.js), así Cypress puede observar cada petición.
 * - En dev, preview y build se inicia MSW (no hay backend real). El selector ?escenario= solo en dev.
 */
export async function startMocking({ win = window, config = env, loadWorker = () => import('./mocks/browser') } = {}) {
  if (win.Cypress) return { scenario: null };
  const scenario = resolveScenario(win.location.search, config.isDev);
  const { createWorker } = await loadWorker();
  await createWorker({ scenario }).start({
    onUnhandledRequest: 'bypass',
    quiet: !config.isDev,
    serviceWorker: { url: `${config.baseUrl}mockServiceWorker.js` },
  });
  return { scenario };
}
