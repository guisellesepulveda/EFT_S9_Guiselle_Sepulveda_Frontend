import { render, screen } from '@testing-library/react';
import App from '../App';
import { setupStore } from '../store';

describe('App', () => {
  it('monta el router del navegador en la URL actual', async () => {
    render(<App store={setupStore()} />);
    expect(await screen.findByRole('heading', { name: 'Resumen de la biblioteca' })).toBeInTheDocument();
    expect(screen.queryByText(/Escenario de error simulado/)).not.toBeInTheDocument();
  });

  it('muestra el aviso cuando hay un escenario de error activo (solo dev)', async () => {
    render(<App store={setupStore()} scenario="401" />);
    expect(screen.getByText(/Escenario de error simulado activo/)).toHaveTextContent('401');
    await screen.findByText('Libros en catálogo');
  });
});

describe('setupStore', () => {
  it('acepta un estado precargado', () => {
    const store = setupStore({ genres: { status: 'succeeded', data: [], error: null, requestId: null } });
    expect(store.getState().genres.status).toBe('succeeded');
    expect(Object.keys(store.getState())).toEqual(['users', 'books', 'genres', 'stats']);
  });
});
