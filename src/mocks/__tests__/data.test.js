import { books } from '../data/books';
import { genres } from '../data/genres';
import { loans } from '../data/loans';
import { users } from '../data/users';
import { FECHA_REFERENCIA, referenceNow } from '../data/reference';
import { getLoanStatus, LOAN_STATUS } from '../../utils/loanStatus';
import { getCopies, MAX_BOOKS_PER_GENRE } from '../db';

/** Verifica que los datos permitan demostrar todos los casos pedidos por el enunciado. */
function isValidIsbn13(isbn) {
  const digits = isbn.replaceAll('-', '');
  if (!/^\d{13}$/.test(digits)) return false;
  const sum = [...digits].reduce((acc, digit, index) => acc + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
  return sum % 10 === 0;
}

describe('datos mock (fuente única)', () => {
  it('tienen el volumen pedido: ~15 usuarios, ~45 libros, 6 géneros y ~40 préstamos', () => {
    expect(users).toHaveLength(15);
    expect(books).toHaveLength(45);
    expect(genres).toHaveLength(6);
    expect(loans).toHaveLength(40);
  });

  it('usan ids string únicos e ISBN-13 con dígito verificador válido', () => {
    for (const list of [users, books, genres, loans]) {
      const ids = list.map((item) => item.id);
      expect(ids.every((id) => typeof id === 'string')).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
    }
    expect(books.every((book) => isValidIsbn13(book.isbn))).toBe(true);
  });

  it('las referencias de préstamos apuntan a usuarios y libros existentes', () => {
    const userIds = new Set(users.map((user) => user.id));
    const bookIds = new Set(books.map((book) => book.id));
    const genreIds = new Set(genres.map((genre) => genre.id));
    expect(loans.every((loan) => userIds.has(loan.userId) && bookIds.has(loan.bookId))).toBe(true);
    expect(books.every((book) => genreIds.has(book.genreId))).toBe(true);
  });

  it('incluyen un género con más de 10 libros y otro con pocos libros', () => {
    const counts = genres.map((genre) => books.filter((book) => book.genreId === genre.id).length);
    expect(Math.max(...counts)).toBeGreaterThan(MAX_BOOKS_PER_GENRE);
    expect(Math.min(...counts)).toBeLessThanOrEqual(3);
  });

  it('nunca prestan más copias de las que existen y hay un libro sin copias disponibles', () => {
    const copies = books.map(getCopies);
    expect(copies.every(({ availableCopies }) => availableCopies >= 0)).toBe(true);
    expect(copies.some(({ availableCopies }) => availableCopies === 0)).toBe(true);
  });

  it('incluyen un libro sin préstamos y un usuario sin préstamos', () => {
    expect(books.some((book) => !loans.some((loan) => loan.bookId === book.id))).toBe(true);
    expect(users.some((user) => !loans.some((loan) => loan.userId === user.id))).toBe(true);
  });

  it('incluyen préstamos activos, atrasados y devueltos respecto de la fecha de referencia', () => {
    const statuses = new Set(loans.map((loan) => getLoanStatus(loan, FECHA_REFERENCIA)));
    expect(statuses).toEqual(new Set(Object.values(LOAN_STATUS)));
  });

  it('un usuario no mantiene dos copias del mismo libro a la vez', () => {
    const keys = loans.filter((loan) => !loan.returnDate).map((loan) => `${loan.userId}-${loan.bookId}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('referenceNow corresponde al mediodía local de la fecha de referencia', () => {
    const now = referenceNow();
    expect(now.getHours()).toBe(12);
    expect(now.toISOString().slice(0, 10)).toBe(FECHA_REFERENCIA);
  });
});
