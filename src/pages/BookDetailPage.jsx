import { Link, useParams } from 'react-router';
import PageHeader from '../components/common/PageHeader';
import AsyncContent from '../components/common/AsyncContent';
import BookDetail from '../components/books/BookDetail';
import { useBook } from '../hooks/useBook';

/** Detalle de un libro (GraphQL Book) con copias y prestatarios. */
export default function BookDetailPage() {
  const { id } = useParams();
  const { status, error, book, retry } = useBook(id);

  return (
    <>
      <Link to="/libros" className="mb-4 inline-block text-sm font-medium text-tinta-800 hover:underline">
        ← Volver a libros
      </Link>
      <AsyncContent
        status={status}
        error={error}
        onRetry={retry}
        loadingLabel="Cargando libro…"
        backTo="/libros"
        backLabel="Ver libros por género"
      >
        {() => (
          <>
            <PageHeader title={book.title} description={`${book.author} · ${book.genre.name}`} />
            <BookDetail book={book} />
          </>
        )}
      </AsyncContent>
    </>
  );
}
