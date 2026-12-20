/**
 * Único punto de acceso a import.meta.env (sintaxis exclusiva de Vite).
 * En Jest, babel-plugin-transform-vite-meta-env traduce estas lecturas a process.env,
 * por lo que este archivo se ejecuta y se cubre en las pruebas sin excluirlo.
 */
export const env = Object.freeze({
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
  baseUrl: import.meta.env.BASE_URL,
});
