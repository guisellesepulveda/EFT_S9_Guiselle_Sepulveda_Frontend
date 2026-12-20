// Babel solo se usa en Jest (Vite compila la app por su cuenta).
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  env: {
    test: {
      // Traduce import.meta.env (sintaxis de Vite) a process.env para que src/config/env.js corra en Jest.
      plugins: ['babel-plugin-transform-vite-meta-env'],
    },
  },
};
