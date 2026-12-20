/**
 * Genera el entregable Guiselle_Sepulveda_PFY2202_EFT_S9.zip con el código fuente.
 * Multiplataforma (Node + archiver) y sin depender de git.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import archiver from 'archiver';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ZIP_NAME = 'Guiselle_Sepulveda_PFY2202_EFT_S9.zip';
const ROOT_FOLDER = 'Guiselle_Sepulveda_PFY2202_EFT_S9';

const IGNORE = [
  'node_modules/**',
  'dist/**',
  'dist-e2e/**',
  'coverage/**',
  '.nyc_output/**',
  'cypress/videos/**',
  'cypress/screenshots/**',
  'cypress/downloads/**',
  '**/*.zip',
  '**/.DS_Store',
  '**/Thumbs.db',
  '.env',
  '.env.*',
  '*.log',
  '.eslintcache',
  '.idea/**',
  '.vscode/settings.json',
  '.git/**',
];

const target = path.join(ROOT, ZIP_NAME);
fs.rmSync(target, { force: true });

const output = fs.createWriteStream(target);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  const kb = (archive.pointer() / 1024).toFixed(1);
  console.log(`✔ ${ZIP_NAME} generado (${kb} KB) en ${target}`);
});
archive.on('warning', (error) => console.warn(error));
archive.on('error', (error) => {
  throw error;
});

archive.pipe(output);
archive.glob('**/*', { cwd: ROOT, dot: true, ignore: IGNORE }, { prefix: ROOT_FOLDER });
await archive.finalize();
