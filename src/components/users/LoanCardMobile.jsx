import { Link } from 'react-router';
import LoanStatusBadge from './LoanStatusBadge';
import { formatDate } from '../../utils/formatDate';

/** Tarjeta apilada con los datos de un préstamo (vista móvil). */
export default function LoanCardMobile({ loan }) {
  return (
    <li className="rounded-lg border border-papel-200 bg-papel-50 p-3">
      <div className="flex items-start justify-between gap-3">
        <Link to={`/libros/${loan.book.id}`} className="font-medium text-tinta-900 hover:underline">
          {loan.book.title}
        </Link>
        <LoanStatusBadge status={loan.status} />
      </div>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm text-tinta-800">
        <dt className="text-tinta-700">Autor</dt>
        <dd>{loan.book.author}</dd>
        <dt className="text-tinta-700">ISBN</dt>
        <dd className="font-mono text-xs leading-5">{loan.book.isbn}</dd>
        <dt className="text-tinta-700">Préstamo</dt>
        <dd>{formatDate(loan.loanDate)}</dd>
        <dt className="text-tinta-700">Devolución</dt>
        <dd>{formatDate(loan.dueDate)}</dd>
        {loan.returnDate && (
          <>
            <dt className="text-tinta-700">Devuelto el</dt>
            <dd>{formatDate(loan.returnDate)}</dd>
          </>
        )}
      </dl>
    </li>
  );
}
