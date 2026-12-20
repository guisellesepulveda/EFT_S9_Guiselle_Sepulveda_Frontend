import { STATUS } from '../../features/asyncEntry';

/** Selector accesible de género literario (label + select). El valor se sincroniza con ?genero=. */
export default function GenreFilter({ genres, status, value, onChange }) {
  const loading = status !== STATUS.SUCCEEDED;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="filtro-genero" className="text-sm font-semibold text-tinta-900">
        Género literario
      </label>
      <select
        id="filtro-genero"
        value={value}
        disabled={loading}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-64 rounded-lg border border-tinta-300 bg-white px-3 py-2 text-sm text-tinta-900 shadow-card hover:border-tinta-500 disabled:cursor-wait disabled:bg-papel-100"
      >
        <option value="">{loading ? 'Cargando géneros…' : 'Selecciona un género'}</option>
        {genres.map((genre) => (
          <option key={genre.id} value={genre.id}>
            {genre.name} ({genre.bookCount})
          </option>
        ))}
      </select>
    </div>
  );
}
