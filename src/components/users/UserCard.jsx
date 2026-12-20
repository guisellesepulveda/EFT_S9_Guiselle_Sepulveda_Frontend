import { Link } from 'react-router';
import LoanList from './LoanList';
import LoanSummary from './LoanSummary';

/** Un usuario con el resumen y el detalle de sus préstamos. */
export default function UserCard({ user }) {
  return (
    <li>
      <article className="rounded-card bg-white p-4 shadow-card ring-1 ring-tinta-900/5 sm:p-5" aria-labelledby={`usuario-${user.id}`}>
        <header className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 id={`usuario-${user.id}`} className="text-lg font-semibold text-tinta-900">
            <Link to={`/usuarios/${user.id}`} className="rounded hover:underline">
              {user.name}
            </Link>
          </h2>
          <LoanSummary user={user} />
        </header>
        <LoanList loans={user.loans} caption={`Préstamos de ${user.name}`} />
      </article>
    </li>
  );
}
