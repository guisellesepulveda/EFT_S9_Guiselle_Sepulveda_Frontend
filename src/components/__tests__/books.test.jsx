import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '../../test-utils/renderWithProviders';
import GenreFilter from '../books/GenreFilter';
import LimitNotice from '../books/LimitNotice';
import CopiesIndicator from '../books/CopiesIndicator';
import BorrowersList from '../books/BorrowersList';
import BookCard from '../books/BookCard';
import BookDetail from '../books/BookDetail';
import { findBook, listGenres } from '../../mocks/db';
import { formatDate } from '../../utils/formatDate';

describe('componentes de libros', () => {
  it('GenreFilter tiene label accesible y notifica el género elegido', async () => {
    const onChange = jest.fn();
    const { user } = renderWithProviders(<GenreFilter genres={listGenres()} status="succeeded" value="" onChange={onChange} />);
    const select = screen.getByRole('combobox', { name: 'Género literario' });
    await user.selectOptions(select, 'poesia');
    expect(onChange).toHaveBeenCalledWith('poesia');
  });

  it('GenreFilter queda deshabilitado mientras cargan los géneros', () => {
    renderWithProviders(<GenreFilter genres={[]} status="loading" value="" onChange={jest.fn()} />);
    expect(screen.getByRole('combobox', { name: 'Género literario' })).toBeDisabled();
    expect(screen.getByRole('option', { name: 'Cargando géneros…' })).toBeInTheDocument();
  });

  it('LimitNotice informa el recorte solo cuando hay más libros que el límite', () => {
    const { rerender } = renderWithProviders(<LimitNotice shown={10} total={13} limit={10} genreName="Fantasía" />);
    expect(screen.getByRole('status')).toHaveTextContent('Mostrando 10 de 13 libros de Fantasía (máximo 10 por género)');
    rerender(<LimitNotice shown={1} total={1} limit={10} genreName="Poesía" />);
    expect(screen.getByRole('status')).toHaveTextContent('Mostrando 1 de 1 libro de Poesía');
    expect(screen.getByRole('status')).not.toHaveTextContent('máximo');
  });

  it('CopiesIndicator pluraliza y avisa cuando no quedan copias', () => {
    const { rerender } = renderWithProviders(<CopiesIndicator borrowed={1} available={2} total={3} />);
    expect(screen.getByText('1 copia prestada')).toBeInTheDocument();
    expect(screen.getByText('2 copias disponibles')).toBeInTheDocument();
    expect(screen.queryByText('Sin copias disponibles')).not.toBeInTheDocument();
    rerender(<CopiesIndicator borrowed={0} available={0} total={0} />);
    expect(screen.getByText('Sin copias disponibles')).toBeInTheDocument();
  });

  it('BorrowersList muestra prestatarios con fechas y estado, o un aviso si no hay', () => {
    const borrowers = [{ id: 'u01', name: 'Ana', loanDate: '2026-11-01', dueDate: '2026-12-01' }];
    const { rerender } = renderWithProviders(<BorrowersList borrowers={borrowers} />);
    expect(screen.getByRole('link', { name: 'Ana' })).toHaveAttribute('href', '/usuarios/u01');
    expect(screen.getByText(`Prestado el ${formatDate('2026-11-01')} · Devuelve el ${formatDate('2026-12-01')}`)).toBeInTheDocument();
    expect(screen.getByText('Atrasado')).toBeInTheDocument();
    rerender(<BorrowersList borrowers={[]} />);
    expect(screen.getByText('Sin préstamos vigentes.')).toBeInTheDocument();
  });

  it('BookCard muestra título enlazado, autor, ISBN, copias y prestatarios', () => {
    const book = findBook('b05');
    renderWithProviders(
      <ul>
        <BookCard book={book} />
      </ul>,
    );
    const card = screen.getByRole('article', { name: book.title });
    expect(within(card).getByRole('link', { name: book.title })).toHaveAttribute('href', '/libros/b05');
    expect(card).toHaveTextContent(book.author);
    expect(card).toHaveTextContent(`ISBN ${book.isbn}`);
    expect(within(card).getAllByRole('listitem')).toHaveLength(book.currentBorrowers.length);
  });

  it('BookDetail enlaza al género y muestra los datos del libro', () => {
    const book = findBook('b45');
    renderWithProviders(<BookDetail book={book} />);
    expect(screen.getByRole('link', { name: book.genre.name })).toHaveAttribute('href', `/libros?genero=${book.genre.id}`);
    expect(screen.getByText(book.isbn)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Prestado actualmente a', level: 3 })).toBeInTheDocument();
  });
});
