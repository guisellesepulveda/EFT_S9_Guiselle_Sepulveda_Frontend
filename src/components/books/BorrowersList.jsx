import { Link } from 'react-router';
import LoanStatusBadge from '../users/LoanStatusBadge';
import { formatDate } from '../../utils/formatDate';
import { getLoanStatus } from '../../utils/loanStatus';

/** Usuarios que mantienen copias prestadas del libro, con fechas y estado. */
export default function BorrowersList({ borrowers, headingLevel: Heading = 'h4' }) {
  return (
    <div>
      <Heading className="text-sm font-semibold text-tinta-900">Prestado actualmente a</Heading>
      {borrowers.length === 0 ? (
        <p className="mt-1 text-sm text-tinta-700">Sin préstamos vigentes.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {borrowers.map((borrower) => (
            <li key={borrower.id} className="flex flex-col gap-1 rounded-lg bg-papel-50 p-2 text-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Link to={`/usuarios/${borrower.id}`} className="font-medium text-tinta-900 hover:underline">
                  {borrower.name}
                </Link>
                <p className="text-xs text-tinta-700">
                  Prestado el {formatDate(borrower.loanDate)} · Devuelve el {formatDate(borrower.dueDate)}
                </p>
              </div>
              <span className="self-start sm:self-auto">
                <LoanStatusBadge status={getLoanStatus({ dueDate: borrower.dueDate, returnDate: null })} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
