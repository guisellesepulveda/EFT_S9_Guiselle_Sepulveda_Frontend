import BookCard from './BookCard';

/** Grilla responsive de libros: 1 columna en móvil, 2 en tablet y 3 en desktop. */
export default function BookList({ books, label }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-label={label}>
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </ul>
  );
}
