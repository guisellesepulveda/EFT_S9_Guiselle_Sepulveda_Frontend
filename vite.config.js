import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import istanbul from 'vite-plugin-istanbul';
import { createE2eInstrumenter } from './config/e2eInstrumenter.js';

// La instrumentación de cobertura solo se activa con CYPRESS_COVERAGE=true (npm run build:e2e):
// los E2E corren contra el build de producción instrumentado (dist-e2e/), nunca contra `npm run build`.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    istanbul({
      include: 'src/**/*',
      exclude: ['node_modules', 'src/mocks/**', 'src/test-utils/**', 'src/**/__tests__/**', 'src/setupTests.js'],
      extension: ['.js', '.jsx'],
      requireEnv: true,
      cypress: true,
      forceBuildInstrument: true,
      instrumenter: createE2eInstrumenter(),
    }),
  ],
  build: {
    // El chunk del backend mock (MSW + graphql) se carga de forma diferida y supera los 500 kB por diseño.
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      // Con cobertura E2E se generan sourcemaps y @tailwindcss/vite no aporta el suyo (solo afecta al CSS).
      onLog(level, log, handler) {
        if (log.code === 'SOURCEMAP_BROKEN' && log.plugin?.startsWith('@tailwindcss/vite')) return;
        handler(level, log);
      },
    },
  },
  server: {
    port: 5173,
    // Los reportes de cobertura y artefactos de Cypress no deben recargar la app durante las pruebas.
    watch: { ignored: ['**/coverage/**', '**/.nyc_output/**', '**/cypress/**', '**/docs/**', '**/dist-e2e/**'] },
  },
  preview: {
    port: 4173,
  },
});
