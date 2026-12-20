import { Link } from 'react-router';
import LoanStatusBadge from './LoanStatusBadge';
import { formatDate } from '../../utils/formatDate';

/** Fila de la tabla de préstamos (desktop/tablet). */
export default function LoanRow({ loan }) {
  return (
    <tr className="border-t border-papel-200 align-top">
      <th scope="row" className="px-3 py-3 text-left font-medium text-tinta-900">
        <Link to={`/libros/${loan.book.id}`} className="rounded hover:underline">
          {loan.book.title}
        </Link>
      </th>
      <td className="px-3 py-3">{loan.book.author}</td>
      <td className="whitespace-nowrap px-3 py-3 font-mono text-xs">{loan.book.isbn}</td>
      <td className="whitespace-nowrap px-3 py-3">{formatDate(loan.loanDate)}</td>
      <td className="whitespace-nowrap px-3 py-3">{formatDate(loan.dueDate)}</td>
      <td className="whitespace-nowrap px-3 py-3">{formatDate(loan.returnDate)}</td>
      <td className="px-3 py-3">
        <LoanStatusBadge status={loan.status} />
      </td>
    </tr>
  );
}
