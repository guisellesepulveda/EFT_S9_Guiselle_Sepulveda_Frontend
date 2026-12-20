import { Link } from 'react-router';
import PageHeader from '../components/common/PageHeader';

/** Página 404 propia para rutas inexistentes. */
export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      <p className="font-serif text-6xl font-semibold text-acento-700" aria-hidden="true">
        404
      </p>
      <PageHeader title="Página no encontrada" description="La dirección que buscas no existe en el sistema de la biblioteca." />
      <Link to="/" className="inline-block rounded-lg bg-tinta-800 px-4 py-2 text-sm font-semibold text-white hover:bg-tinta-700">
        Volver al inicio
      </Link>
    </div>
  );
}
