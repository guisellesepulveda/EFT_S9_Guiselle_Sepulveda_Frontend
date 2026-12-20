import { books } from './data/books';
import { genres } from './data/genres';
import { loans } from './data/loans';
import { users } from './data/users';
import { getLoanStatus, isOnLoan, LOAN_STATUS } from '../utils/loanStatus';

/**
 * "Base de datos" del backend mock: consultas puras sobre src/mocks/data.
 * Las copias prestadas y disponibles se CALCULAN a partir de los préstamos sin devolver.
 */
export const MAX_BOOKS_PER_GENRE = 10;

const indexById = (list) => new Map(list.map((item) => [item.id, item]));
const booksById = indexById(books);
const usersById = indexById(users);
const genresById = indexById(genres);
const collator = new Intl.Collator('es', { sensitivity: 'base' });

/** Préstamos de un libro que aún no se devuelven (activos o atrasados). */
export function getLoansOnLoanForBook(bookId) {
  return loans.filter((loan) => loan.bookId === bookId && isOnLoan(loan));
}

/** Copias prestadas = préstamos sin devolver; disponibles = totalCopies − prestadas. */
export function getCopies(book) {
  const borrowedCopies = getLoansOnLoanForBook(book.id).length;
  return { borrowedCopies, availableCopies: book.totalCopies - borrowedCopies };
}

function serializeUser(user) {
  const userLoans = loans
    .filter((loan) => loan.userId === user.id)
    .sort((a, b) => b.loanDate.localeCompare(a.loanDate))
    .map(({ id, bookId, loanDate, dueDate, returnDate }) => {
      const { title, author, isbn } = booksById.get(bookId);
      return { id, loanDate, dueDate, returnDate, book: { id: bookId, title, author, isbn } };
    });
  return { ...user, loans: userLoans };
}

function serializeBook(book) {
  const currentBorrowers = getLoansOnLoanForBook(book.id)
    .sort((a, b) => a.loanDate.localeCompare(b.loanDate))
    .map(({ userId, loanDate, dueDate }) => ({
      id: userId,
      name: usersById.get(userId).name,
      loanDate,
      dueDate,
    }));
  const { genreId, ...rest } = book;
  return { ...rest, genre: genresById.get(genreId), ...getCopies(book), currentBorrowers };
}

/** Usuarios ordenados por nombre, cada uno con sus préstamos (datos del libro embebidos). */
export function listUsersWithLoans() {
  return [...users].sort((a, b) => collator.compare(a.name, b.name)).map(serializeUser);
}

export function findUserWithLoans(id) {
  const user = usersById.get(id);
  return user ? serializeUser(user) : null;
}

/** Géneros con la cantidad total de libros de cada uno. */
export function listGenres() {
  return genres.map((genre) => ({
    ...genre,
    bookCount: books.filter((book) => book.genreId === genre.id).length,
  }));
}

/** Libros de un género ordenados por título, recortados a `limit`. null si el género no existe. */
export function findBooksByGenre(genreId, limit) {
  const genre = genresById.get(genreId);
  if (!genre) return null;
  const all = books
    .filter((book) => book.genreId === genreId)
    .sort((a, b) => collator.compare(a.title, b.title));
  return { genre, total: all.length, limit, books: all.slice(0, limit).map(serializeBook) };
}

export function findBook(id) {
  const book = booksById.get(id);
  return book ? serializeBook(book) : null;
}

/** Resumen de la biblioteca para la página de inicio. */
export function getStats(today) {
  const onLoan = loans.filter(isOnLoan);
  const totalCopies = books.reduce((sum, book) => sum + book.totalCopies, 0);
  return {
    totalBooks: books.length,
    totalCopies,
    borrowedCopies: onLoan.length,
    availableCopies: totalCopies - onLoan.length,
    overdueLoans: onLoan.filter((loan) => getLoanStatus(loan, today) === LOAN_STATUS.OVERDUE).length,
    activeUsers: new Set(onLoan.map((loan) => loan.userId)).size,
    totalUsers: users.length,
    totalGenres: genres.length,
  };
}
