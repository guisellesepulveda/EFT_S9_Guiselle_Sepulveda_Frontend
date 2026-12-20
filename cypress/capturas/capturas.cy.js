import { listGenres, MAX_BOOKS_PER_GENRE } from '../../src/mocks/db';

/** npm run capturas → genera docs/capturas/<vista>-<corte>.png para la entrega. */
const VIEWPORTS = [
  ['movil', 375, 812],
  ['tablet', 768, 1024],
  ['desktop', 1280, 800],
];
const bigGenre = listGenres().find((genre) => genre.bookCount > MAX_BOOKS_PER_GENRE);
const PAGES = [
  ['inicio', '/', 'usuarios registrados'],
  ['usuarios', '/usuarios', 'usuarios registrados'],
  ['detalle-usuario', '/usuarios/u01', 'Historial de préstamos'],
  ['libros-genero', `/libros?genero=${bigGenre.id}`, 'Mostrando'],
  ['detalle-libro', '/libros/b05', 'Copias y préstamos'],
];

describe('Capturas de la aplicación funcionando', () => {
  VIEWPORTS.forEach(([name, width, height]) => {
    PAGES.forEach(([page, path, readyText]) => {
      it(`${page} en ${name}`, () => {
        cy.viewport(width, height);
        cy.visitApp(path);
        cy.contains(readyText);
        cy.get('[aria-busy="true"]').should('not.exist');
        // Se agranda el viewport al alto del documento (dos pasadas, por si el layout cambia al crecer).
        const fitToContent = () =>
          cy.document().then((doc) => cy.viewport(width, Math.max(height, doc.documentElement.scrollHeight)));
        fitToContent();
        fitToContent();
        cy.screenshot(`${page}-${name}`, { capture: 'viewport', overwrite: true });
      });
    });
  });
});
