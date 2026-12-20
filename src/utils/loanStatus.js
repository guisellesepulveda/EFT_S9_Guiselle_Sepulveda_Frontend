import { toISODate } from './clock';

/** Estados posibles de un préstamo (se calculan, nunca se guardan). */
export const LOAN_STATUS = Object.freeze({
  ACTIVE: 'activo',
  OVERDUE: 'atrasado',
  RETURNED: 'devuelto',
});

export const LOAN_STATUS_LABELS = Object.freeze({
  [LOAN_STATUS.ACTIVE]: 'Activo',
  [LOAN_STATUS.OVERDUE]: 'Atrasado',
  [LOAN_STATUS.RETURNED]: 'Devuelto',
});

/** Un préstamo mantiene la copia fuera de la biblioteca mientras no tenga fecha real de devolución. */
export function isOnLoan(loan) {
  return !loan.returnDate;
}

/**
 * Calcula el estado de un préstamo respecto de "hoy".
 * Devuelto si tiene returnDate; Atrasado si la fecha comprometida ya pasó; si no, Activo.
 * Las fechas son 'YYYY-MM-DD', por lo que la comparación de strings es cronológica.
 */
export function getLoanStatus(loan, today = toISODate()) {
  if (!isOnLoan(loan)) return LOAN_STATUS.RETURNED;
  return loan.dueDate < today ? LOAN_STATUS.OVERDUE : LOAN_STATUS.ACTIVE;
}
