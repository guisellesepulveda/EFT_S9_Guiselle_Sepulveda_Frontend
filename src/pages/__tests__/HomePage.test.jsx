import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { renderApp } from '../../test-utils/renderWithProviders';
import { getStats, listGenres } from '../../mocks/db';
import { FECHA_REFERENCIA } from '../../mocks/data/reference';

describe('HomePage', () => {
  it('muestra los indicadores como "cargando" y luego los totales reales', async () => {
    renderApp('/');
    const section = screen.getByRole('region', { name: 'Indicadores' });
    expect(section).toHaveAttribute('aria-busy', 'true');
    expect(within(section).getAllByText('Cargando…')).toHaveLength(4);

    const stats = getStats(FECHA_REFERENCIA);
    expect(await within(section).findByText(String(stats.totalBooks))).toBeInTheDocument();
    expect(section).toHaveAttribute('aria-busy', 'false');
    expect(within(section).getByText(String(stats.overdueLoans))).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Resumen de la biblioteca', level: 1 })).toBeInTheDocument();
  });

  it('ofrece accesos rápidos a cada género', async () => {
    renderApp('/');
    const genres = await screen.findByRole('list', { name: 'Géneros' });
    expect(within(genres).getAllByRole('link')).toHaveLength(listGenres().length);
    expect(within(genres).getByRole('link', { name: 'Fantasía' })).toHaveAttribute('href', '/libros?genero=fantasia');
  });

  it('si /api/stats falla muestra ErrorState y "Reintentar" recupera los datos', async () => {
    server.use(http.get('/api/stats', () => HttpResponse.json({ error: { message: 'caído' } }, { status: 500 }), { once: true }));
    const { user } = renderApp('/');
    expect(await screen.findByRole('alert')).toHaveTextContent('Error del servidor (500)');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText(String(getStats(FECHA_REFERENCIA).totalBooks))).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('si /api/genres falla también se avisa y se puede reintentar', async () => {
    server.use(http.get('/api/genres', () => HttpResponse.json({}, { status: 401 }), { once: true }));
    const { user } = renderApp('/');
    expect(await screen.findByRole('alert')).toHaveTextContent('Acceso no autorizado (401)');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('list', { name: 'Géneros' })).toBeInTheDocument();
  });
});
