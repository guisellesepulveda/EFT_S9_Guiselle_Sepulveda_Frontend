import { screen } from '@testing-library/react';
import { renderApp } from '../../test-utils/renderWithProviders';
import { findBook, findUserWithLoans } from '../../mocks/db';

describe('enrutamiento (mismas rutas que producción, en memoria)', () => {
  it.each([
    ['/', 'Resumen de la biblioteca', 'Inicio'],
    ['/usuarios', 'Usuarios y préstamos', 'Usuarios'],
    ['/libros', 'Libros por género', 'Libros'],
  ])('%s muestra "%s" y marca el NavLink %s como activo', async (route, heading, navLabel) => {
    renderApp(route);
    expect(await screen.findByRole('heading', { name: heading, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: navLabel })).toHaveAttribute('aria-current', 'page');
  });

  it('/usuarios/:id y /libros/:id resuelven sus detalles', async () => {
    const { unmount } = renderApp('/usuarios/u03');
    expect(await screen.findByRole('heading', { name: findUserWithLoans('u03').name, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Usuarios' })).toHaveAttribute('aria-current', 'page');
    unmount();
    renderApp('/libros/b10');
    expect(await screen.findByRole('heading', { name: findBook('b10').title, level: 1 })).toBeInTheDocument();
  });

  it('una ruta inexistente muestra la página 404 propia', async () => {
    const { user, router } = renderApp('/ruta/que/no/existe');
    expect(screen.getByRole('heading', { name: 'Página no encontrada', level: 1 })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Volver al inicio' }));
    expect(router.state.location.pathname).toBe('/');
  });

  it('navegar desde el listado al detalle de un usuario actualiza la URL', async () => {
    const { user, router } = renderApp('/usuarios');
    const target = findUserWithLoans('u05');
    await user.click(await screen.findByRole('link', { name: target.name }));
    expect(router.state.location.pathname).toBe('/usuarios/u05');
    expect(await screen.findByRole('heading', { name: target.name, level: 1 })).toBeInTheDocument();
  });
});
