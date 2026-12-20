/**
 * Tarjeta de indicador del inicio (dt/dd dentro de un <dl>).
 * Con value null muestra un skeleton y "Cargando…": nunca un 0 que en realidad es una carga pendiente.
 */
export default function StatCard({ label, value, hint, tone }) {
  const loading = value === null;
  return (
    <div className="rounded-card bg-white p-5 shadow-card ring-1 ring-tinta-900/5">
      <dt className="text-sm font-medium text-tinta-700">{label}</dt>
      <dd className="mt-2">
        {loading ? (
          <span className="block h-9 w-16 animate-pulse rounded-md bg-papel-100 motion-reduce:animate-none">
            <span className="sr-only">Cargando…</span>
          </span>
        ) : (
          <span className={`font-serif text-3xl font-semibold ${tone === 'alerta' && value > 0 ? 'text-atrasado-700' : 'text-tinta-900'}`}>
            {value}
          </span>
        )}
        {hint && <span className="mt-1 block text-xs text-tinta-700">{hint}</span>}
      </dd>
    </div>
  );
}
