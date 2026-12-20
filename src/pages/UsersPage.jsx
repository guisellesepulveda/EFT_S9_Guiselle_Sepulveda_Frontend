import PageHeader from '../components/common/PageHeader';
import AsyncContent from '../components/common/AsyncContent';
import EmptyState from '../components/common/EmptyState';
import UserLoansList from '../components/users/UserLoansList';
import { useUsers } from '../hooks/useUsers';
import { pluralize } from '../utils/pluralize';

/** Usuarios y sus préstamos (RF1) vía REST GET /api/users. */
export default function UsersPage() {
  const { status, error, users, retry } = useUsers();

  return (
    <>
      <PageHeader
        title="Usuarios y préstamos"
        description="Libros solicitados por cada usuario con su autor, ISBN, fechas y estado del préstamo."
      />
      <AsyncContent status={status} error={error} onRetry={retry} loadingLabel="Cargando usuarios…">
        {() =>
          users.length === 0 ? (
            <EmptyState title="No hay usuarios registrados" />
          ) : (
            <>
              <p className="mb-4 text-sm text-tinta-800">{pluralize(users.length, 'usuario registrado', 'usuarios registrados')}</p>
              <UserLoansList users={users} />
            </>
          )
        }
      </AsyncContent>
    </>
  );
}
