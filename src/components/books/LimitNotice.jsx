import { pluralize } from '../../utils/pluralize';

/** Informa cuántos libros se muestran del total del género (máximo 10, límite aplicado por el backend). */
export default function LimitNotice({ shown, total, limit, genreName }) {
  return (
    <p role="status" className="mb-4 text-sm text-tinta-800">
      Mostrando <strong>{shown}</strong> de <strong>{pluralize(total, 'libro')}</strong> de {genreName}
      {total > shown && <span className="text-tinta-700"> (máximo {limit} por género)</span>}
    </p>
  );
}
