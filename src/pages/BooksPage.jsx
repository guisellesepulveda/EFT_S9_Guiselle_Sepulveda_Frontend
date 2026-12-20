import PageHeader from '../components/common/PageHeader';
import AsyncContent from '../components/common/AsyncContent';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import GenreFilter from '../components/books/GenreFilter';
import LimitNotice from '../components/books/LimitNotice';
import BookList from '../components/books/BookList';
import { useGenreParam } from '../hooks/useGenreParam';
import { useGenres } from '../hooks/useGenres';
import { useBooksByGenre } from '../hooks/useBooksByGenre';
import { STATUS } from '../features/asyncEntry';

/** Libros por género (RF2): géneros vía REST, libros vía GraphQL BooksByGenre; el género vive en ?genero=. */
export default function BooksPage() {
  const [genre, setGenre] = useGenreParam();
  const genres = useGenres();
  const books = useBooksByGenre(genre);

  return (
    <>
      <PageHeader title="Libros por género" description="Copias prestadas, disponibles y usuarios que mantienen cada libro.">
        <GenreFilter genres={genres.genres} status={genres.status} value={genre} onChange={setGenre} />
      </PageHeader>
      {genres.status === STATUS.FAILED && (
        <div className="mb-6">
          <ErrorState error={genres.error} onRetry={genres.retry} />
        </div>
      )}
      {!genre ? (
        <EmptyState title="Selecciona un género" description="Elige un género literario para ver hasta 10 de sus libros." />
      ) : (
        <AsyncContent status={books.status} error={books.error} onRetry={books.retry} loadingLabel="Cargando libros…">
          {() =>
            books.result.books.length === 0 ? (
              <EmptyState title="Este género aún no tiene libros" />
            ) : (
              <>
                <LimitNotice
                  shown={books.result.books.length}
                  total={books.result.total}
                  limit={books.result.limit}
                  genreName={books.result.genre.name}
                />
                <BookList books={books.result.books} label={`Libros de ${books.result.genre.name}`} />
              </>
            )
          }
        </AsyncContent>
      )}
    </>
  );
}
