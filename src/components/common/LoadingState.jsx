/** Indicador de carga con skeleton; aria-live anuncia la carga a lectores de pantalla. */
export default function LoadingState({ label = 'Cargando…', rows = 3 }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-3">
      <p className="text-sm font-medium text-tinta-700">{label}</p>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-20 animate-pulse rounded-card bg-papel-100 motion-reduce:animate-none" aria-hidden="true" />
      ))}
    </div>
  );
}
