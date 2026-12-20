import { setupServer } from 'msw/node';
import { handlers } from './handlers';

/** Servidor MSW para Jest: intercepta fetch en Node con los mismos handlers que el navegador. */
export const server = setupServer(...handlers);
