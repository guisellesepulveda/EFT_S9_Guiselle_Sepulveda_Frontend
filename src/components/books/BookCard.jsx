import { Link } from 'react-router';
import CopiesIndicator from './CopiesIndicator';
import BorrowersList from './BorrowersList';

/** Tarjeta de un libro del filtro: datos, copias y prestatarios. */
export default function BookCard({ book }) {
  return (
    <li>
      <article className="flex h-full flex-col gap-4 rounded-card bg-white p-4 shadow-card ring-1 ring-tinta-900/5 sm:p-5" aria-labelledby={`libro-${book.id}`}>
        <header>
          <h3 id={`libro-${book.id}`} className="font-serif text-lg font-semibold text-tinta-900">
            <Link to={`/libros/${book.id}`} className="rounded hover:underline">
              {book.title}
            </Link>
          </h3>
          <p className="text-sm text-tinta-800">{book.author}</p>
          <p className="font-mono text-xs text-tinta-700">ISBN {book.isbn}</p>
        </header>
        <CopiesIndicator borrowed={book.borrowedCopies} available={book.availableCopies} total={book.totalCopies} />
        <BorrowersList borrowers={book.currentBorrowers} />
      </article>
    </li>
  );
}
