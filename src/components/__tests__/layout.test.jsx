import { screen, within } from '@testing-library/react';
import { renderApp, renderWithProviders } from '../../test-utils/renderWithProviders';
import Navbar from '../layout/Navbar';
import Footer from '../layout/Footer';

describe('Navbar', () => {
  it('marca el enlace activo con aria-current según la ruta', () => {
    renderWithProviders(<Navbar />, { route: '/usuarios' });
    expect(screen.getByRole('link', { name: 'Usuarios' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
  });

  it('el menú móvil se abre y se cierra al elegir un enlace', async () => {
    const { user, router } = renderWithProviders(<Navbar />);
    const toggle = screen.getByRole('button', { name: 'Menú' });
    const menu = document.getElementById('menu-principal');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(menu).toHaveClass('hidden');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(menu).toHaveClass('flex');
    await user.click(within(menu).getByRole('link', { name: 'Libros' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(router.state.location.pathname).toBe('/libros');
  });
});

describe('AppLayout y Footer', () => {
  it('tiene landmarks header, nav, main y footer con la autoría', async () => {
    renderApp('/');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Guiselle Sepúlveda Bustos');
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#contenido');
    await screen.findByText('Libros en catálogo');
  });

  it('Footer menciona el curso', () => {
    renderWithProviders(<Footer />);
    expect(screen.getByText(/Desarrollo Frontend II \(PFY2202\)/)).toBeInTheDocument();
  });
});
