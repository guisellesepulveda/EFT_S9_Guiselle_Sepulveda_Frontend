import { useState } from 'react';
import { Provider } from 'react-redux';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { routes } from './routes';
import ScenarioBanner from '../components/common/ScenarioBanner';

/** Raíz de la app: store de Redux, aviso de escenario (solo dev) y router del navegador. */
export default function App({ store, scenario = null }) {
  const [router] = useState(() => createBrowserRouter(routes));
  return (
    <Provider store={store}>
      {scenario && <ScenarioBanner scenario={scenario} />}
      <RouterProvider router={router} />
    </Provider>
  );
}
