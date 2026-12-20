import { listGenres, listUsersWithLoans, MAX_BOOKS_PER_GENRE } from '../../src/mocks/db';

const VIEWPORTS = [
  { name: 'móvil', width: 375, height: 812, columns: 1, mobileMenu: true, table: false },
  { name: 'tablet', width: 768, height: 1024, columns: 2, mobileMenu: false, table: true },
  { name: 'desktop', width: 1280, height: 800, columns: 3, mobileMenu: false, table: true },
];
const bigGenre = listGenres().find((genre) => genre.bookCount > MAX_BOOKS_PER_GENRE);
const userWithLoans = listUsersWithLoans().find((user) => user.loans.length > 0);

const columnCount = ($el) => getComputedStyle($el[0]).gridTemplateColumns.split(' ').length;

describe('Diseño responsive en tres cortes', () => {
  VIEWPORTS.forEach((viewport) => {
    describe(`${viewport.name} (${viewport.width}px)`, () => {
      beforeEach(() => {
        cy.viewport(viewport.width, viewport.height);
      });

      it('no hay desplazamiento horizontal y la navegación se adapta', () => {
        cy.visitApp('/');
        cy.contains('dt', 'Libros en catálogo');
        cy.document().then((doc) => {
          expect(doc.documentElement.scrollWidth).to.be.at.most(viewport.width);
        });
        cy.contains('button', 'Menú').should(viewport.mobileMenu ? 'be.visible' : 'not.be.visible');
        cy.get('#menu-principal').should(viewport.mobileMenu ? 'not.be.visible' : 'be.visible');
      });

      it(`préstamos: ${viewport.table ? 'tabla' : 'tarjetas apiladas'}`, () => {
        cy.visitApp('/usuarios');
        const caption = `Préstamos de ${userWithLoans.name}`;
        cy.get(`table:contains("${caption}")`).should(viewport.table ? 'be.visible' : 'not.be.visible');
        cy.get(`ul[aria-label="${caption}"]`).should(viewport.table ? 'not.be.visible' : 'be.visible');
      });

      it(`libros en ${viewport.columns} columna(s)`, () => {
        cy.visitApp(`/libros?genero=${bigGenre.id}`);
        cy.get(`ul[aria-label="Libros de ${bigGenre.name}"]`).should(($list) => {
          expect(columnCount($list)).to.eq(viewport.columns);
        });
      });
    });
  });

  it('el menú móvil se abre, navega y se cierra', () => {
    cy.viewport(375, 812);
    cy.visitApp('/');
    cy.contains('button', 'Menú').should('have.attr', 'aria-expanded', 'false').click();
    cy.contains('button', 'Menú').should('have.attr', 'aria-expanded', 'true');
    cy.get('#menu-principal').should('be.visible').contains('a', 'Usuarios').click();
    cy.location('pathname').should('eq', '/usuarios');
    cy.get('#menu-principal').should('not.be.visible');
    cy.contains('button', 'Menú').should('have.attr', 'aria-expanded', 'false');
  });
});
