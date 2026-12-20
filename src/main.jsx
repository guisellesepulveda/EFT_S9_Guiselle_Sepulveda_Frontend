import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './app/App';
import { setupStore } from './app/store';
import { startMocking } from './bootstrap';

/**
 * Punto de entrada: primero arranca el backend mock (MSW) y luego monta la app.
 * Si MSW no pudiera iniciar, se informa en consola y la app se monta igual: cada petición fallida
 * se mostrará con ErrorState y "Reintentar" (ningún error queda oculto).
 */
export const ready = startMocking()
  .catch((error) => {
    console.error('No fue posible iniciar el backend mock (MSW):', error);
    return { scenario: null };
  })
  .then(({ scenario }) => {
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <App store={setupStore()} scenario={scenario} />
      </StrictMode>,
    );
  });
