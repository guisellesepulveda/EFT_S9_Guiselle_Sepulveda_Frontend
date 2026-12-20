import { books } from '../../src/mocks/data/books';
import { findBook } from '../../src/mocks/db';
import { formatDate } from '../../src/utils/formatDate';
import { pluralize } from '../../src/utils/pluralize';

const details = books.map((book) => findBook(book.id));
const soldOut = details.find((book) => book.availableCopies === 0);
const withoutLoans = details.find((book) => book.currentBorrowers.length === 0);

describe('Detalle de libro (GraphQL Book)', () => {
  beforeEach(() => {
    cy.aliasGraphql();
  });

  it('consulta Book por id y muestra datos, copias y prestatarios', () => {
    cy.visitApp(`/libros/${soldOut.id}`);
    cy.wait('@gqlBook').then(({ request, response }) => {
      expect(request.body.operationName).to.eq('Book');
      expect(request.body.variables).to.deep.equal({ id: soldOut.id });
      expect(response.body.data.book.availableCopies).to.eq(0);
    });
    cy.findHeading(soldOut.title);
    cy.contains(soldOut.isbn);
    cy.contains(pluralize(soldOut.borrowedCopies, 'copia prestada', 'copias prestadas'));
    cy.contains('Sin copias disponibles');
    soldOut.currentBorrowers.forEach((borrower) => {
      cy.contains('li', borrower.name).should('contain.text', formatDate(borrower.dueDate));
    });
  });

  it('un libro sin préstamos lo indica y enlaza a su género', () => {
    cy.visitApp(`/libros/${withoutLoans.id}`);
    cy.findHeading(withoutLoans.title);
    cy.contains('Sin préstamos vigentes.');
    cy.contains('a', withoutLoans.genre.name).click();
    cy.location('search').should('eq', `?genero=${withoutLoans.genre.id}`);
  });

  it('desde un prestatario se navega al detalle del usuario', () => {
    const borrower = soldOut.currentBorrowers[0];
    cy.visitApp(`/libros/${soldOut.id}`);
    cy.contains('a', borrower.name).click();
    cy.location('pathname').should('eq', `/usuarios/${borrower.id}`);
    cy.findHeading(borrower.name);
  });

  it('se llega al detalle desde la tarjeta del listado por género', () => {
    cy.visitApp(`/libros?genero=${withoutLoans.genre.id}`);
    cy.contains('article h3 a', withoutLoans.title).click();
    cy.location('pathname').should('eq', `/libros/${withoutLoans.id}`);
    cy.wait('@gqlBook');
  });
});
