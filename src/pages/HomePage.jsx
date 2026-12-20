import PageHeader from '../components/common/PageHeader';
import ErrorState from '../components/common/ErrorState';
import StatsOverview from '../components/home/StatsOverview';
import QuickLinks from '../components/home/QuickLinks';
import { useStats } from '../hooks/useStats';
import { useGenres } from '../hooks/useGenres';
import { STATUS } from '../features/asyncEntry';

/** Inicio: resumen de la biblioteca (REST /api/stats) y accesos rápidos por género (REST /api/genres). */
export default function HomePage() {
  const stats = useStats();
  const genres = useGenres();

  return (
    <>
      <PageHeader
        title="Resumen de la biblioteca"
        description="Estado general de la colección y de los préstamos de Lecturas para Todos."
      />
      {stats.status === STATUS.FAILED ? (
        <ErrorState error={stats.error} onRetry={stats.retry} />
      ) : (
        <StatsOverview cards={stats.cards} loading={stats.status !== STATUS.SUCCEEDED} />
      )}
      <QuickLinks genres={genres.genres} />
      {genres.status === STATUS.FAILED && (
        <div className="mt-4">
          <ErrorState error={genres.error} onRetry={genres.retry} />
        </div>
      )}
    </>
  );
}
