import AppLayout from '../components/layout/AppLayout';
import HomePage from '../pages/HomePage';
import UsersPage from '../pages/UsersPage';
import UserDetailPage from '../pages/UserDetailPage';
import BooksPage from '../pages/BooksPage';
import BookDetailPage from '../pages/BookDetailPage';
import NotFoundPage from '../pages/NotFoundPage';

/**
 * Rutas de la app como objetos: la app las usa con createBrowserRouter y los tests con
 * createMemoryRouter, garantizando que se prueba exactamente la misma configuración.
 */
export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'usuarios', element: <UsersPage /> },
      { path: 'usuarios/:id', element: <UserDetailPage /> },
      { path: 'libros', element: <BooksPage /> },
      { path: 'libros/:id', element: <BookDetailPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
