import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '../../test-utils/renderWithProviders';
import LoanList from '../users/LoanList';
import LoanStatusBadge from '../users/LoanStatusBadge';
import UserCard from '../users/UserCard';
import UserDetail from '../users/UserDetail';
import { withLoanSummary } from '../../features/users/usersSelectors';
import { listUsersWithLoans } from '../../mocks/db';
import { formatDate } from '../../utils/formatDate';

const userWithReturned = withLoanSummary(listUsersWithLoans().find((user) => user.loans.some((loan) => loan.returnDate)));
const returnedLoan = userWithReturned.loans.find((loan) => loan.returnDate);

describe('componentes de usuarios', () => {
  it.each([
    ['activo', 'Activo'],
    ['atrasado', 'Atrasado'],
    ['devuelto', 'Devuelto'],
  ])('LoanStatusBadge muestra el texto del estado %s', (status, label) => {
    renderWithProviders(<LoanStatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('LoanList muestra una tabla semántica con caption y encabezados con scope', () => {
    renderWithProviders(<LoanList loans={userWithReturned.loans} caption="Préstamos de prueba" />);
    const table = screen.getByRole('table', { name: 'Préstamos de prueba' });
    expect(within(table).getAllByRole('columnheader')).toHaveLength(7);
    expect(within(table).getAllByRole('columnheader')[0]).toHaveAttribute('scope', 'col');
    expect(within(table).getAllByRole('rowheader')).toHaveLength(userWithReturned.loans.length);
    expect(within(table).getByText(formatDate(returnedLoan.returnDate))).toBeInTheDocument();
  });

  it('LoanList muestra tarjetas apiladas para móvil con la fecha real de devolución', () => {
    renderWithProviders(<LoanList loans={[returnedLoan]} caption="Móvil" />);
    const list = screen.getByRole('list', { name: 'Móvil' });
    const card = within(list).getByRole('listitem');
    expect(card).toHaveTextContent(returnedLoan.book.isbn);
    expect(card).toHaveTextContent(`Devuelto el${formatDate(returnedLoan.returnDate)}`);
  });

  it('LoanList avisa cuando no hay préstamos', () => {
    renderWithProviders(<LoanList loans={[]} caption="Vacío" />);
    expect(screen.getByText('Este usuario no tiene préstamos registrados.')).toBeInTheDocument();
  });

  it('UserCard enlaza al detalle y resume los préstamos por estado', () => {
    renderWithProviders(
      <ul>
        <UserCard user={userWithReturned} />
      </ul>,
    );
    expect(screen.getByRole('link', { name: userWithReturned.name })).toHaveAttribute('href', `/usuarios/${userWithReturned.id}`);
    expect(screen.getByText(`${userWithReturned.returnedCount} devuelto${userWithReturned.returnedCount === 1 ? '' : 's'}`)).toBeInTheDocument();
  });

  it('UserDetail muestra correo, fecha de socio e historial', () => {
    renderWithProviders(<UserDetail user={userWithReturned} />);
    expect(screen.getByText(userWithReturned.email)).toBeInTheDocument();
    expect(screen.getByText(formatDate(userWithReturned.memberSince))).toBeInTheDocument();
    expect(screen.getByRole('table', { name: `Historial de préstamos de ${userWithReturned.name}` })).toBeInTheDocument();
  });
});
