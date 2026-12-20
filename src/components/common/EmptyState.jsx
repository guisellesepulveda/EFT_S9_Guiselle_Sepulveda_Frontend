/** Mensaje para listas vacías o cuando falta una selección. */
export default function EmptyState({ title, description, children }) {
  return (
    <div className="rounded-card border border-dashed border-papel-300 bg-white p-6 text-center">
      <h2 className="text-lg font-semibold text-tinta-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-tinta-700">{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
