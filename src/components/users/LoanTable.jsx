import LoanRow from './LoanRow';

const COLUMNS = ['Libro', 'Autor', 'ISBN', 'Préstamo', 'Devolución comprometida', 'Devuelto el', 'Estado'];

/** Tabla semántica de préstamos (caption + th scope). Se muestra desde el corte md (tablet). */
export default function LoanTable({ loans, caption }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full text-left text-sm text-tinta-800">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-papel-100 text-xs uppercase tracking-wide text-tinta-800">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-3 py-2 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <LoanRow key={loan.id} loan={loan} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
