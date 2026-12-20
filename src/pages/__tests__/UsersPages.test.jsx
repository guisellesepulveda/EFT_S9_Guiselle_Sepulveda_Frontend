import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { renderApp } from '../../test-utils/renderWithProviders';
import { findUserWithLoans, listUsersWithLoans } from '../../mocks/db';
import { formatDate } from '../../utils/formatDate';
import { getLoanStatus, LOAN_STATUS_LABELS } from '../../utils/loanStatus';
import { pluralize } from '../../utils/pluralize';

const users = listUsersWithLoans();

describe('UsersPage (RF1)', () => {
  it('muestra cada usuario con título, autor, ISBN, fechas y estado de sus préstamos', async () => {
    renderApp('/usuarios');
    expect(screen.getByRole('status')).toHaveTextContent('Cargando usuarios…');
    expect(await screen.findByText(pluralize(users.length, 'usuario registrado', 'usuarios registrados'))).toBeInTheDocument();

    const sample = users.find((user) => user.loans.length > 0);
    const loan = sample.loans[0];
    const table = screen.getByRole('table', { name: `Préstamos de ${sample.name}` });
    const row = within(table).getByRole('rowheader', { name: loan.book.title }).closest('tr');
    expect(row).toHaveTextContent(loan.book.author);
    expect(row).toHaveTextContent(loan.book.isbn);
    expect(row).toHaveTextContent(formatDate(loan.loanDate));
    expect(row).toHaveTextContent(formatDate(loan.dueDate));
    expect(row).toHaveTextContent(LOAN_STATUS_LABELS[getLoanStatus(loan)]);
  });

  it('indica cuando un usuario no tiene préstamos', async () => {
    renderApp('/usuarios');
    const withoutLoans = users.find((user) => user.loans.length === 0);
    const card = (await screen.findByRole('article', { name: withoutLoans.name }));
    expect(card).toHaveTextContent('Este usuario no tiene préstamos registrados.');
  });

  it('muestra un estado vacío si no hay usuarios', async () => {
    server.use(http.get('/api/users', () => HttpResponse.json({ data: [] })));
    renderApp('/usuarios');
    expect(await screen.findByRole('heading', { name: 'No hay usuarios registrados' })).toBeInTheDocument();
  });

  it('ante un 401 muestra el error y "Reintentar" carga el listado', async () => {
    server.use(http.get('/api/users', () => HttpResponse.json({ error: { message: 'Sin credenciales' } }, { status: 401 }), { once: true }));
    const { user } = renderApp('/usuarios');
    expect(await screen.findByRole('alert')).toHaveTextContent('Acceso no autorizado (401)');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('list', { name: 'Usuarios' })).toBeInTheDocument();
  });
});

describe('UserDetailPage', () => {
  it('muestra el detalle del usuario con la fecha real de devolución', async () => {
    const user = findUserWithLoans('u01');
    const returned = user.loans.find((loan) => loan.returnDate);
    renderApp('/usuarios/u01');
    expect(await screen.findByRole('heading', { name: user.name, level: 1 })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: `Historial de préstamos de ${user.name}` });
    expect(within(table).getByRole('rowheader', { name: returned.book.title }).closest('tr')).toHaveTextContent(
      formatDate(returned.returnDate),
    );
    expect(screen.getByRole('link', { name: '← Volver a usuarios' })).toHaveAttribute('href', '/usuarios');
  });

  it('un usuario inexistente muestra el 404 del cliente HTTP con enlace al listado', async () => {
    renderApp('/usuarios/u99');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('No encontrado (404)');
    expect(alert).toHaveTextContent('No existe un usuario con id "u99".');
    expect(within(alert).getByRole('link', { name: 'Ver todos los usuarios' })).toHaveAttribute('href', '/usuarios');
  });

  it('un id con formato inválido muestra el 400', async () => {
    renderApp('/usuarios/abc');
    expect(await screen.findByRole('alert')).toHaveTextContent('Solicitud inválida (400)');
  });

  it('"Reintentar" vuelve a pedir el detalle tras un error de red', async () => {
    server.use(http.get('/api/users/:id', () => HttpResponse.error(), { once: true }));
    const { user } = renderApp('/usuarios/u02');
    expect(await screen.findByRole('alert')).toHaveTextContent('Sin conexión con el servidor');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: findUserWithLoans('u02').name, level: 1 })).toBeInTheDocument();
  });
});
