import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'cypress';
import codeCoverageTask from '@cypress/code-coverage/task';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    retries: 0,
    setupNodeEvents(on, config) {
      codeCoverageTask(on, config);
      const capturing = config.screenshotsFolder.includes(path.join('docs', 'capturas'));
      // Capturas: ventana headless alta para fotografiar la página completa de una sola vez.
      on('before:browser:launch', (browser, launchOptions) => {
        if (capturing && browser.name === 'electron') {
          launchOptions.preferences.width = 1400;
          launchOptions.preferences.height = 6000;
        }
        return launchOptions;
      });
      // npm run capturas: deja cada captura directamente en docs/capturas/<nombre>.png
      on('after:screenshot', (details) => {
        if (!details.path.includes(`${path.sep}docs${path.sep}capturas${path.sep}`)) return details;
        const target = path.resolve('docs', 'capturas', `${details.name}.png`);
        fs.renameSync(details.path, target);
        // Borra la subcarpeta por spec que crea Cypress si quedó vacía.
        const folder = path.dirname(details.path);
        if (fs.readdirSync(folder).length === 0) fs.rmdirSync(folder);
        return { path: target };
      });
      return config;
    },
  },
});
