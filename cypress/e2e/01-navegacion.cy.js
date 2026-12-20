import { findBook, findUserWithLoans } from '../../src/mocks/db';
import { NAV_ITEMS } from '../../src/components/layout/Navbar';

describe('Navegación con React Router', () => {
  it('recorre todas las secciones desde la barra y marca el NavLink activo', () => {
    cy.visitApp('/');
    cy.findHeading('Resumen de la biblioteca');
    cy.get('nav[aria-label="Principal"]').within(() => {
      NAV_ITEMS.forEach(({ to, label }) => {
        cy.contains('a', label).click();
        cy.location('pathname').should('eq', to);
        cy.contains('a', label).should('have.attr', 'aria-current', 'page');
      });
    });
  });

  it('el logo vuelve al inicio y el historial del navegador funciona', () => {
    cy.visitApp('/libros');
    cy.findHeading('Libros por género');
    cy.contains('a', 'Lecturas para Todos').click();
    cy.location('pathname').should('eq', '/');
    cy.go('back');
    cy.location('pathname').should('eq', '/libros');
  });

  it('resuelve las rutas de detalle /usuarios/:id y /libros/:id', () => {
    cy.visitApp('/usuarios/u02');
    cy.findHeading(findUserWithLoans('u02').name);
    cy.visitApp('/libros/b14');
    cy.findHeading(findBook('b14').title);
  });

  it('una ruta inexistente muestra la página 404 propia', () => {
    cy.visitApp('/esta/ruta/no/existe');
    cy.findHeading('Página no encontrada');
    cy.contains('a', 'Volver al inicio').click();
    cy.location('pathname').should('eq', '/');
  });
});
