import Badge from '../common/Badge';
import { pluralize } from '../../utils/pluralize';

/** Totales de préstamos de un usuario por estado. */
export default function LoanSummary({ user }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge tone="activo">{pluralize(user.activeCount, 'activo')}</Badge>
      <Badge tone="atrasado">{pluralize(user.overdueCount, 'atrasado')}</Badge>
      <Badge tone="devuelto">{pluralize(user.returnedCount, 'devuelto')}</Badge>
    </div>
  );
}
