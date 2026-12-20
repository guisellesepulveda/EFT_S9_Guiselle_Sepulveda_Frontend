import { findUserWithLoans, listUsersWithLoans } from '../../src/mocks/db';
import { FECHA_REFERENCIA } from '../../src/mocks/data/reference';
import { formatDate } from '../../src/utils/formatDate';
import { getLoanStatus, LOAN_STATUS, LOAN_STATUS_LABELS } from '../../src/utils/loanStatus';
import { pluralize } from '../../src/utils/pluralize';

const users = listUsersWithLoans();
const statusOf = (loan) => getLoanStatus(loan, FECHA_REFERENCIA);
const allLoans = users.flatMap((user) => user.loans.map((loan) => ({ ...loan, user })));
const overdueLoan = allLoans.find((loan) => statusOf(loan) === LOAN_STATUS.OVERDUE);
const returnedLoan = allLoans.find((loan) => statusOf(loan) === LOAN_STATUS.RETURNED);

describe('RF1 · Usuarios y sus préstamos', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/users').as('getUsers');
  });

  it('consume GET /api/users y lista a todos los usuarios', () => {
    cy.visitApp('/usuarios');
    cy.wait('@getUsers').then(({ request, response }) => {
      expect(request.method).to.eq('GET');
      expect(response.statusCode).to.eq(200);
      expect(response.body.data).to.have.length(users.length);
      expect(response.body.data[0].loans[0].book).to.have.all.keys('id', 'title', 'author', 'isbn');
    });
    cy.contains(pluralize(users.length, 'usuario registrado', 'usuarios registrados'));
    cy.get('ul[aria-label="Usuarios"] > li').should('have.length', users.length);
  });

  it('cada préstamo muestra título, autor, ISBN, fechas y estado', () => {
    const user = users.find((item) => item.loans.length >= 2);
    cy.visitApp('/usuarios');
    cy.wait('@getUsers');
    cy.get(`table:contains("Préstamos de ${user.name}")`).within(() => {
      user.loans.forEach((loan) => {
        cy.contains('th[scope="row"]', loan.book.title)
          .parent('tr')
          .should('contain.text', loan.book.author)
          .and('contain.text', loan.book.isbn)
          .and('contain.text', formatDate(loan.loanDate))
          .and('contain.text', formatDate(loan.dueDate))
          .and('contain.text', LOAN_STATUS_LABELS[statusOf(loan)]);
      });
    });
  });

  it('distingue préstamos activos, atrasados y devueltos (con fecha real de devolución)', () => {
    cy.visitApp('/usuarios');
    cy.wait('@getUsers');
    const counts = Object.values(LOAN_STATUS).map((status) => [status, allLoans.filter((loan) => statusOf(loan) === status).length]);
    counts.forEach(([status, count]) => {
      cy.get('table tbody').contains('span', LOAN_STATUS_LABELS[status]).should('exist');
      cy.get('table tbody span').filter(`:contains("${LOAN_STATUS_LABELS[status]}")`).should('have.length', count);
    });
    cy.contains('th[scope="row"]', overdueLoan.book.title).parent('tr').should('contain.text', 'Atrasado');
    cy.get(`table:contains("Préstamos de ${returnedLoan.user.name}")`)
      .contains('th[scope="row"]', returnedLoan.book.title)
      .parent('tr')
      .should('contain.text', formatDate(returnedLoan.returnDate));
  });

  it('abre el detalle del usuario consumiendo GET /api/users/:id', () => {
    const target = findUserWithLoans(returnedLoan.user.id);
    cy.intercept('GET', '/api/users/*').as('getUser');
    cy.visitApp('/usuarios');
    cy.wait('@getUsers');
    cy.contains('h2 a', target.name).click();
    cy.location('pathname').should('eq', `/usuarios/${target.id}`);
    cy.wait('@getUser').its('response.body.data.id').should('eq', target.id);
    cy.findHeading(target.name);
    cy.contains(target.email);
    cy.contains(`Historial de préstamos de ${target.name}`).should('exist');
    cy.contains('a', '← Volver a usuarios').click();
    cy.location('pathname').should('eq', '/usuarios');
  });

  it('un usuario sin préstamos lo indica explícitamente', () => {
    const withoutLoans = users.find((user) => user.loans.length === 0);
    cy.visitApp(`/usuarios/${withoutLoans.id}`);
    cy.findHeading(withoutLoans.name);
    cy.contains('Este usuario no tiene préstamos registrados.');
  });

  it('un usuario inexistente muestra el 404 de la API', () => {
    cy.intercept('GET', '/api/users/*').as('getUser');
    cy.visitApp('/usuarios/u999');
    cy.wait('@getUser').its('response.statusCode').should('eq', 404);
    cy.get('[role="alert"]').should('contain.text', 'No encontrado (404)').and('contain.text', 'u999');
  });
});
