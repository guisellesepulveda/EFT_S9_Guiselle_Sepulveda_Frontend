import Badge from '../common/Badge';
import { pluralize } from '../../utils/pluralize';

/** Copias prestadas y disponibles en texto + barra proporcional (decorativa). */
export default function CopiesIndicator({ borrowed, available, total }) {
  const percent = total === 0 ? 0 : Math.round((borrowed / total) * 100);
  return (
    <div className="space-y-2">
      <p className="flex flex-wrap items-center gap-2 text-sm text-tinta-800">
        <span>{pluralize(borrowed, 'copia prestada', 'copias prestadas')}</span>
        <span aria-hidden="true">·</span>
        <span>{pluralize(available, 'copia disponible', 'copias disponibles')}</span>
        {available === 0 && <Badge tone="atrasado">Sin copias disponibles</Badge>}
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-activo-50 ring-1 ring-inset ring-tinta-900/10" aria-hidden="true">
        <div className="h-full rounded-full bg-tinta-600" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
