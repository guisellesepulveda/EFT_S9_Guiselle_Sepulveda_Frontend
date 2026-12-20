import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test-utils/renderWithProviders';
import ErrorState from '../common/ErrorState';
import LoadingState from '../common/LoadingState';
import EmptyState from '../common/EmptyState';
import Badge from '../common/Badge';
import StatCard from '../common/StatCard';
import PageHeader from '../common/PageHeader';
import ScenarioBanner from '../common/ScenarioBanner';
import AsyncContent from '../common/AsyncContent';

describe('ErrorState', () => {
  it('muestra el mensaje específico del código, el detalle y reintenta al hacer clic', async () => {
    const onRetry = jest.fn();
    const user = userEvent.setup();
    render(<ErrorState error={{ code: 'UNAUTHORIZED', message: 'Token ausente' }} onRetry={onRetry} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Acceso no autorizado (401)');
    expect(alert).toHaveTextContent('Detalle: Token ausente');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('ofrece un enlace para volver cuando se indica backTo', () => {
    renderWithProviders(<ErrorState error={{ code: 'NOT_FOUND' }} onRetry={jest.fn()} backTo="/usuarios" backLabel="Ver usuarios" />);
    expect(screen.getByRole('link', { name: 'Ver usuarios' })).toHaveAttribute('href', '/usuarios');
    expect(screen.queryByText(/Detalle:/)).not.toBeInTheDocument();
  });
});

describe('componentes comunes', () => {
  it('LoadingState anuncia la carga con aria-live y aria-busy', () => {
    render(<LoadingState label="Cargando usuarios…" rows={2} />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(status).toHaveTextContent('Cargando usuarios…');
  });

  it('LoadingState usa un texto por defecto', () => {
    render(<LoadingState />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
  });

  it('EmptyState muestra título, descripción y acciones opcionales', () => {
    const { rerender } = render(
      <EmptyState title="Vacío" description="Nada aquí">
        <button type="button">Acción</button>
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { name: 'Vacío' })).toBeInTheDocument();
    expect(screen.getByText('Nada aquí')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Acción' })).toBeInTheDocument();
    rerender(<EmptyState title="Solo título" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('Badge usa el tono neutro por defecto', () => {
    render(<Badge>Etiqueta</Badge>);
    expect(screen.getByText('Etiqueta')).toHaveClass('bg-tinta-50');
  });

  it('StatCard muestra skeleton con "Cargando…" cuando el valor es null, nunca un 0', () => {
    render(
      <dl>
        <StatCard label="Copias prestadas" value={null} hint={null} />
      </dl>,
    );
    expect(screen.getByText('Cargando…')).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('StatCard resalta en rojo un valor de alerta mayor a cero', () => {
    const { rerender } = render(
      <dl>
        <StatCard label="Atrasados" value={3} hint="Vencidos" tone="alerta" />
      </dl>,
    );
    expect(screen.getByText('3')).toHaveClass('text-atrasado-700');
    expect(screen.getByText('Vencidos')).toBeInTheDocument();
    rerender(
      <dl>
        <StatCard label="Atrasados" value={0} tone="alerta" />
      </dl>,
    );
    expect(screen.getByText('0')).toHaveClass('text-tinta-900');
  });

  it('PageHeader actualiza el título de la pestaña y acepta acciones', () => {
    render(
      <PageHeader title="Usuarios">
        <span>acción</span>
      </PageHeader>,
    );
    expect(document.title).toBe('Usuarios · Lecturas para Todos');
    expect(screen.getByText('acción')).toBeInTheDocument();
  });

  it('ScenarioBanner informa el escenario activo', () => {
    render(<ScenarioBanner scenario="500" />);
    expect(screen.getByRole('status')).toHaveTextContent('Escenario de error simulado activo: 500');
  });

  it('AsyncContent elige entre carga, error y contenido', () => {
    const { rerender } = render(<AsyncContent status="idle">{() => <p>contenido</p>}</AsyncContent>);
    expect(screen.getByRole('status')).toBeInTheDocument();
    rerender(
      <AsyncContent status="failed" error={{ code: 'SERVER_ERROR' }} onRetry={jest.fn()}>
        {() => <p>contenido</p>}
      </AsyncContent>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Error del servidor (500)');
    rerender(<AsyncContent status="succeeded">{() => <p>contenido</p>}</AsyncContent>);
    expect(screen.getByText('contenido')).toBeInTheDocument();
  });
});
