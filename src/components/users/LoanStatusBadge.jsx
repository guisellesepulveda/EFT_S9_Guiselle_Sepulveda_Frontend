import Badge from '../common/Badge';
import { LOAN_STATUS_LABELS } from '../../utils/loanStatus';

/** Badge del estado de un préstamo: Activo, Atrasado o Devuelto (color + texto). */
export default function LoanStatusBadge({ status }) {
  return (
    <Badge tone={status}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {LOAN_STATUS_LABELS[status]}
    </Badge>
  );
}
