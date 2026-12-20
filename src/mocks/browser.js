import { setupWorker } from 'msw/browser';
import { createHandlers } from './handlers';

/** Crea el Service Worker de MSW para el navegador (dev, preview y build: no existe backend real). */
export function createWorker(options) {
  return setupWorker(...createHandlers(options));
}
