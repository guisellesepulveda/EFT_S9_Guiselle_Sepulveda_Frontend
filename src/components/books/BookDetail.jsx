import { Link } from 'react-router';
import CopiesIndicator from './CopiesIndicator';
import BorrowersList from './BorrowersList';

/** Ficha completa de un libro: datos bibliográficos, copias y prestatarios actuales. */
export default function BookDetail({ book }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section aria-labelledby="datos-libro" className="rounded-card bg-white p-5 shadow-card ring-1 ring-tinta-900/5 lg:col-span-1">
        <h2 id="datos-libro" className="text-lg font-semibold text-tinta-900">
          Datos del libro
        </h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="text-tinta-700">Autor</dt>
            <dd className="font-medium text-tinta-900">{book.author}</dd>
          </div>
          <div>
            <dt className="text-tinta-700">ISBN</dt>
            <dd className="font-mono text-tinta-900">{book.isbn}</dd>
          </div>
          <div>
            <dt className="text-tinta-700">Año</dt>
            <dd className="font-medium text-tinta-900">{book.year}</dd>
          </div>
          <div>
            <dt className="text-tinta-700">Género</dt>
            <dd>
              <Link to={`/libros?genero=${book.genre.id}`} className="font-medium text-tinta-800 underline hover:text-tinta-600">
                {book.genre.name}
              </Link>
            </dd>
          </div>
          <div>
            <dt className="text-tinta-700">Copias totales</dt>
            <dd className="font-medium text-tinta-900">{book.totalCopies}</dd>
          </div>
        </dl>
      </section>
      <section aria-labelledby="copias-libro" className="space-y-5 rounded-card bg-white p-5 shadow-card ring-1 ring-tinta-900/5 lg:col-span-2">
        <h2 id="copias-libro" className="text-lg font-semibold text-tinta-900">
          Copias y préstamos
        </h2>
        <CopiesIndicator borrowed={book.borrowedCopies} available={book.availableCopies} total={book.totalCopies} />
        <BorrowersList borrowers={book.currentBorrowers} headingLevel="h3" />
      </section>
    </div>
  );
}
