import { Link } from 'react-router';

const cardClass =
  'block rounded-card bg-white p-5 shadow-card ring-1 ring-tinta-900/5 transition hover:-translate-y-0.5 hover:shadow-elevado motion-reduce:transition-none';

/** Accesos rápidos a las vistas principales y a cada género. */
export default function QuickLinks({ genres }) {
  return (
    <section aria-labelledby="accesos" className="mt-8">
      <h2 id="accesos" className="mb-3 text-lg font-semibold text-tinta-900">
        Accesos rápidos
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Link to="/usuarios" className={cardClass}>
          <span className="block font-semibold text-tinta-900">Usuarios y préstamos</span>
          <span className="mt-1 block text-sm text-tinta-700">Revisa qué libros tiene cada usuario y su estado.</span>
        </Link>
        <Link to="/libros" className={cardClass}>
          <span className="block font-semibold text-tinta-900">Libros por género</span>
          <span className="mt-1 block text-sm text-tinta-700">Consulta copias prestadas, disponibles y prestatarios.</span>
        </Link>
      </div>
      {genres.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Géneros">
          {genres.map((genre) => (
            <li key={genre.id}>
              <Link
                to={`/libros?genero=${genre.id}`}
                className="inline-block rounded-full bg-tinta-50 px-3 py-1 text-sm font-medium text-tinta-800 ring-1 ring-tinta-800/15 hover:bg-tinta-100"
              >
                {genre.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
