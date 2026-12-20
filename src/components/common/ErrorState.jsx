import { Link } from 'react-router';
import { getErrorMessage } from '../../services/errorMessages';

/** Muestra un error con mensaje específico por código y un botón "Reintentar" que vuelve a despachar el thunk. */
export default function ErrorState({ error, onRetry, backTo, backLabel = 'Volver' }) {
  const { title, description, detail } = getErrorMessage(error);

  return (
    <div role="alert" className="rounded-card border border-atrasado-700/30 bg-atrasado-50 p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-atrasado-700">{title}</h2>
      <p className="mt-1 text-sm text-tinta-900">{description}</p>
      {detail && <p className="mt-1 text-sm text-tinta-800">Detalle: {detail}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-tinta-800 px-4 py-2 text-sm font-semibold text-white hover:bg-tinta-700"
        >
          Reintentar
        </button>
        {backTo && (
          <Link
            to={backTo}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-tinta-800 ring-1 ring-tinta-800/30 hover:bg-white"
          >
            {backLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
