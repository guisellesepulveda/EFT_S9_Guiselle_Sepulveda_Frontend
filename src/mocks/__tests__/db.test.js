import { books } from '../data/books';
import { loans } from '../data/loans';
import { users } from '../data/users';
import {
  findBook,
  findBooksByGenre,
  findUserWithLoans,
  getCopies,
  getLoansOnLoanForBook,
  getStats,
  listGenres,
  listUsersWithLoans,
} from '../db';
import { FECHA_REFERENCIA } from '../data/reference';
import { getLoanStatus, LOAN_STATUS } from '../../utils/loanStatus';

describe('db del backend mock', () => {
  it('calcula copias prestadas como préstamos sin devolver y disponibles como el resto', () => {
    const book = books.find((item) => item.id === 'b05');
    const onLoan = loans.filter((loan) => loan.bookId === 'b05' && !loan.returnDate);
    expect(getLoansOnLoanForBook('b05')).toHaveLength(onLoan.length);
    expect(getCopies(book)).toEqual({ borrowedCopies: onLoan.length, availableCopies: book.totalCopies - onLoan.length });
  });

  it('lista usuarios ordenados por nombre con préstamos y datos del libro embebidos', () => {
    const list = listUsersWithLoans();
    expect(list).toHaveLength(users.length);
    const names = list.map((user) => user.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'es')));
    const withLoans = list.find((user) => user.loans.length > 1);
    expect(withLoans.loans[0].book).toEqual(
      expect.objectContaining({ title: expect.any(String), author: expect.any(String), isbn: expect.any(String) }),
    );
    const dates = withLoans.loans.map((loan) => loan.loanDate);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('busca un usuario por id o devuelve null', () => {
    expect(findUserWithLoans('u01').name).toBe(users[0].name);
    expect(findUserWithLoans('u99')).toBeNull();
  });

  it('lista géneros con la cantidad de libros de cada uno', () => {
    const genres = listGenres();
    expect(genres.reduce((sum, genre) => sum + genre.bookCount, 0)).toBe(books.length);
  });

  it('recorta los libros de un género al límite y los ordena por título', () => {
    const fantasy = findBooksByGenre('fantasia', 10);
    const total = books.filter((book) => book.genreId === 'fantasia').length;
    expect(fantasy.total).toBe(total);
    expect(fantasy.books).toHaveLength(Math.min(10, total));
    const titles = fantasy.books.map((book) => book.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })));
    expect(fantasy.books[0]).not.toHaveProperty('genreId');
    expect(findBooksByGenre('no-existe', 10)).toBeNull();
  });

  it('entrega el detalle de un libro con prestatarios actuales o null', () => {
    const book = findBook('b05');
    expect(book.genre.id).toBe('fantasia');
    expect(book.currentBorrowers.map((borrower) => borrower.id)).toEqual(
      loans.filter((loan) => loan.bookId === 'b05' && !loan.returnDate).map((loan) => loan.userId),
    );
    expect(findBook('b99')).toBeNull();
  });

  it('calcula el resumen de la biblioteca según la fecha indicada', () => {
    const stats = getStats(FECHA_REFERENCIA);
    const onLoan = loans.filter((loan) => !loan.returnDate);
    expect(stats.totalBooks).toBe(books.length);
    expect(stats.borrowedCopies).toBe(onLoan.length);
    expect(stats.availableCopies).toBe(stats.totalCopies - onLoan.length);
    expect(stats.overdueLoans).toBe(onLoan.filter((loan) => getLoanStatus(loan, FECHA_REFERENCIA) === LOAN_STATUS.OVERDUE).length);
    expect(stats.activeUsers).toBe(new Set(onLoan.map((loan) => loan.userId)).size);
    expect(getStats('2099-01-01').overdueLoans).toBe(onLoan.length);
  });
});
