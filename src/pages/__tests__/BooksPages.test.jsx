import { screen, waitFor, within } from '@testing-library/react';
import { graphql, http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { renderApp, trackRequests } from '../../test-utils/renderWithProviders';
import { findBook, findBooksByGenre, listGenres } from '../../mocks/db';
import { pluralize } from '../../utils/pluralize';

const gql = graphql.link('/graphql');
const genres = listGenres();
const bigGenre = genres.find((genre) => genre.bookCount > 10);
const smallGenre = genres.find((genre) => genre.bookCount <= 10);

describe('BooksPage (RF2)', () => {
  it('sin género pide elegir uno; al elegirlo actualiza ?genero= y aplica el límite de 10', async () => {
    const { user, router } = renderApp('/libros');
    expect(screen.getByRole('heading', { name: 'Selecciona un género' })).toBeInTheDocument();
    const select = screen.getByRole('combobox', { name: 'Género literario' });
    await waitFor(() => expect(select).toBeEnabled());

    await user.selectOptions(select, bigGenre.id);
    expect(router.state.location.search).toBe(`?genero=${bigGenre.id}`);
    const notice = await screen.findByText(/Mostrando/);
    expect(notice.closest('p')).toHaveTextContent(`Mostrando 10 de ${pluralize(bigGenre.bookCount, 'libro')} de ${bigGenre.name}`);
    const list = screen.getByRole('list', { name: `Libros de ${bigGenre.name}` });
    expect(within(list).getAllByRole('article')).toHaveLength(10);
  });

  it('muestra copias prestadas/disponibles y prestatarios de cada libro', async () => {
    renderApp(`/libros?genero=${bigGenre.id}`);
    const result = findBooksByGenre(bigGenre.id, 10);
    const book = result.books.find((item) => item.currentBorrowers.length > 0);
    const card = await screen.findByRole('article', { name: book.title });
    expect(card).toHaveTextContent(pluralize(book.borrowedCopies, 'copia prestada', 'copias prestadas'));
    expect(card).toHaveTextContent(pluralize(book.availableCopies, 'copia disponible', 'copias disponibles'));
    expect(within(card).getByRole('link', { name: book.currentBorrowers[0].name })).toBeInTheDocument();
  });

  it('usa la caché por género y permite limpiar la selección', async () => {
    const requests = trackRequests();
    const { user, router } = renderApp(`/libros?genero=${smallGenre.id}`);
    await screen.findByRole('list', { name: `Libros de ${smallGenre.name}` });
    const select = screen.getByRole('combobox', { name: 'Género literario' });
    await waitFor(() => expect(select).toBeEnabled());

    await user.selectOptions(select, bigGenre.id);
    await screen.findByRole('list', { name: `Libros de ${bigGenre.name}` });
    await user.selectOptions(select, smallGenre.id);
    expect(screen.getByRole('list', { name: `Libros de ${smallGenre.name}` })).toBeInTheDocument();
    expect(requests.filter((request) => request.url === '/graphql')).toHaveLength(2);

    await user.selectOptions(select, '');
    expect(router.state.location.search).toBe('');
    expect(screen.getByRole('heading', { name: 'Selecciona un género' })).toBeInTheDocument();
  });

  it('un género inexistente en la URL muestra el error NOT_FOUND de GraphQL', async () => {
    renderApp('/libros?genero=terror');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('No encontrado (404)');
    expect(alert).toHaveTextContent('No existe el género "terror".');
  });

  it('un error GraphQL se avisa siempre y "Reintentar" lo resuelve', async () => {
    server.use(
      gql.query('BooksByGenre', () => HttpResponse.json({ data: null, errors: [{ message: 'Servicio no disponible' }] }), { once: true }),
    );
    const { user } = renderApp(`/libros?genero=${smallGenre.id}`);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Error en la consulta de libros');
    expect(alert).toHaveTextContent('Servicio no disponible');
    await user.click(within(alert).getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('list', { name: `Libros de ${smallGenre.name}` })).toBeInTheDocument();
  });

  it('muestra un estado vacío si el género no tiene libros', async () => {
    server.use(
      gql.query('BooksByGenre', () =>
        HttpResponse.json({ data: { booksByGenre: { genre: { id: 'x', name: 'X' }, total: 0, limit: 10, books: [] } } }),
      ),
    );
    renderApp('/libros?genero=x');
    expect(await screen.findByRole('heading', { name: 'Este género aún no tiene libros' })).toBeInTheDocument();
  });

  it('si fallan los géneros se avisa con su propio ErrorState', async () => {
    server.use(http.get('/api/genres', () => HttpResponse.json({}, { status: 403 }), { once: true }));
    const { user } = renderApp('/libros');
    expect(await screen.findByRole('alert')).toHaveTextContent('Acceso denegado (403)');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Género literario' })).toBeEnabled());
  });
});

describe('BookDetailPage', () => {
  it('muestra datos, copias y prestatarios del libro', async () => {
    const book = findBook('b05');
    renderApp('/libros/b05');
    expect(await screen.findByRole('heading', { name: book.title, level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Sin copias disponibles')).toBeInTheDocument();
    for (const borrower of book.currentBorrowers) {
      expect(screen.getByRole('link', { name: borrower.name })).toHaveAttribute('href', `/usuarios/${borrower.id}`);
    }
  });

  it('un libro inexistente muestra NOT_FOUND con enlace a libros', async () => {
    renderApp('/libros/b99');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('No existe un libro con id "b99".');
    expect(within(alert).getByRole('link', { name: 'Ver libros por género' })).toHaveAttribute('href', '/libros');
  });

  it('un error 500 en GraphQL se puede reintentar', async () => {
    server.use(gql.query('Book', () => HttpResponse.json({}, { status: 500 }), { once: true }));
    const { user } = renderApp('/libros/b01');
    expect(await screen.findByRole('alert')).toHaveTextContent('Error del servidor (500)');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: findBook('b01').title, level: 1 })).toBeInTheDocument();
  });
});
