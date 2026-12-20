import { findBooksByGenre, listGenres, MAX_BOOKS_PER_GENRE } from '../../src/mocks/db';
import { pluralize } from '../../src/utils/pluralize';

const genres = listGenres();
const bigGenre = genres.find((genre) => genre.bookCount > MAX_BOOKS_PER_GENRE);
const smallGenre = [...genres].sort((a, b) => a.bookCount - b.bookCount)[0];

describe('RF2 · Filtro por género y disponibilidad de copias', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/genres').as('getGenres');
    cy.aliasGraphql();
  });

  it('carga los géneros por REST y sincroniza el género elegido con ?genero=', () => {
    cy.visitApp('/libros');
    cy.wait('@getGenres').its('response.body.data').should('have.length', genres.length);
    cy.contains('h2', 'Selecciona un género');
    cy.get('#filtro-genero').should('be.enabled').select(bigGenre.id);
    cy.location('search').should('eq', `?genero=${bigGenre.id}`);
    cy.wait('@gqlBooksByGenre').then(({ request, response }) => {
      expect(request.body.operationName).to.eq('BooksByGenre');
      expect(request.body.variables).to.deep.equal({ genre: bigGenre.id, limit: MAX_BOOKS_PER_GENRE });
      expect(response.body.data.booksByGenre.books).to.have.length(MAX_BOOKS_PER_GENRE);
    });
  });

  it(`aplica el límite de ${MAX_BOOKS_PER_GENRE} libros en el género grande y lo informa`, () => {
    cy.visitApp(`/libros?genero=${bigGenre.id}`);
    cy.wait('@gqlBooksByGenre');
    cy.get('[role="status"]').should(
      'contain.text',
      `Mostrando ${MAX_BOOKS_PER_GENRE} de ${pluralize(bigGenre.bookCount, 'libro')} de ${bigGenre.name}`,
    );
    cy.get(`ul[aria-label="Libros de ${bigGenre.name}"] article`).should('have.length', MAX_BOOKS_PER_GENRE);
  });

  it('muestra copias prestadas, disponibles y los prestatarios de cada libro', () => {
    const { books } = findBooksByGenre(bigGenre.id, MAX_BOOKS_PER_GENRE);
    cy.visitApp(`/libros?genero=${bigGenre.id}`);
    cy.wait('@gqlBooksByGenre');
    books.forEach((book) => {
      cy.contains('article h3', book.title)
        .closest('article')
        .within(() => {
          cy.contains(book.author);
          cy.contains(`ISBN ${book.isbn}`);
          cy.contains(pluralize(book.borrowedCopies, 'copia prestada', 'copias prestadas'));
          cy.contains(pluralize(book.availableCopies, 'copia disponible', 'copias disponibles'));
          if (book.currentBorrowers.length === 0) cy.contains('Sin préstamos vigentes.');
          book.currentBorrowers.forEach((borrower) => cy.contains('a', borrower.name));
        });
    });
  });

  it('un género pequeño no muestra aviso de recorte y la caché evita repetir consultas', () => {
    const graphqlCalls = [];
    cy.intercept('POST', '/graphql', (req) => {
      graphqlCalls.push(req.body.variables.genre);
    });
    cy.visitApp(`/libros?genero=${smallGenre.id}`);
    cy.get('#filtro-genero').should('have.value', smallGenre.id);
    cy.get('[role="status"]')
      .should('contain.text', `Mostrando ${smallGenre.bookCount} de ${pluralize(smallGenre.bookCount, 'libro')}`)
      .and('not.contain.text', 'máximo');
    cy.get('#filtro-genero').select(bigGenre.id);
    cy.get(`ul[aria-label="Libros de ${bigGenre.name}"]`).should('exist');
    cy.get('#filtro-genero').select(smallGenre.id);
    cy.get(`ul[aria-label="Libros de ${smallGenre.name}"]`).should('exist');
    // Volver a un género ya cargado no genera una nueva consulta GraphQL (caché por género en Redux).
    cy.then(() => expect(graphqlCalls).to.deep.equal([smallGenre.id, bigGenre.id]));
  });
});
