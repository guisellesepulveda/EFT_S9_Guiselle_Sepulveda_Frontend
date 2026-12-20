import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { setupStore } from '../app/store';
import { routes } from '../app/routes';
import { server } from '../mocks/server';

/**
 * Renderiza un componente con store de Redux real y un router en memoria.
 * @param {import('react').ReactElement} ui
 * @param {{ route?: string, preloadedState?: object, store?: object }} [options]
 */
export function renderWithProviders(ui, { route = '/', preloadedState, store = setupStore(preloadedState) } = {}) {
  const router = createMemoryRouter([{ path: '*', element: ui }], { initialEntries: [route] });
  const user = userEvent.setup();
  const view = render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { ...view, store, router, user };
}

/** Renderiza la app completa (las mismas rutas de producción) en la URL indicada. */
export function renderApp(route = '/', { preloadedState, store = setupStore(preloadedState) } = {}) {
  const router = createMemoryRouter(routes, { initialEntries: [route] });
  const user = userEvent.setup();
  const view = render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return { ...view, store, router, user };
}

/** Cuenta las peticiones que llegan a MSW (para verificar caché y condition). */
export function trackRequests() {
  const requests = [];
  server.events.on('request:start', ({ request }) => {
    requests.push({ method: request.method, url: new URL(request.url).pathname });
  });
  return requests;
}
