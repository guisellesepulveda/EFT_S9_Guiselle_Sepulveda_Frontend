import StatCard from '../common/StatCard';

/** Grilla de indicadores del inicio (aria-busy mientras los totales están incompletos). */
export default function StatsOverview({ cards, loading }) {
  return (
    <section aria-labelledby="titulo-resumen" aria-busy={loading}>
      <h2 id="titulo-resumen" className="sr-only">
        Indicadores
      </h2>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.id} {...card} />
        ))}
      </dl>
    </section>
  );
}
