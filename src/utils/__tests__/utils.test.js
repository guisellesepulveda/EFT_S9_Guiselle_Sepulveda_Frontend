import { clock, toISODate } from '../clock';
import { formatDate } from '../formatDate';
import { pluralize } from '../pluralize';
import { getLoanStatus, isOnLoan, LOAN_STATUS, LOAN_STATUS_LABELS } from '../loanStatus';
import { FECHA_REFERENCIA } from '../../mocks/data/reference';

describe('clock', () => {
  it('toISODate formatea una fecha local como YYYY-MM-DD con ceros a la izquierda', () => {
    expect(toISODate(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });

  it('toISODate usa clock.now() cuando no recibe fecha (mockeado a la fecha de referencia)', () => {
    expect(toISODate()).toBe(FECHA_REFERENCIA);
  });

  it('clock.now real devuelve la fecha actual', () => {
    jest.restoreAllMocks();
    const before = Date.now();
    expect(clock.now().getTime()).toBeGreaterThanOrEqual(before);
  });
});

describe('formatDate', () => {
  it('formatea fechas en español de Chile sin desfase de zona horaria', () => {
    expect(formatDate('2026-12-01')).toBe('01 dic 2026');
  });

  it('devuelve un guion largo si la fecha falta o es inválida', () => {
    expect(formatDate(null)).toBe('—');
    expect(formatDate('no-es-fecha')).toBe('—');
  });
});

describe('pluralize', () => {
  it('usa singular para 1 y plural regular para el resto', () => {
    expect(pluralize(1, 'copia')).toBe('1 copia');
    expect(pluralize(0, 'copia')).toBe('0 copias');
    expect(pluralize(3, 'copia')).toBe('3 copias');
  });

  it('acepta un plural irregular', () => {
    expect(pluralize(2, 'copia disponible', 'copias disponibles')).toBe('2 copias disponibles');
  });
});

describe('loanStatus', () => {
  const today = '2026-12-19';

  it('un préstamo con fecha real de devolución está Devuelto', () => {
    expect(getLoanStatus({ dueDate: '2026-12-01', returnDate: '2026-12-02' }, today)).toBe(LOAN_STATUS.RETURNED);
  });

  it('un préstamo vencido sin devolver está Atrasado', () => {
    expect(getLoanStatus({ dueDate: '2026-12-18', returnDate: null }, today)).toBe(LOAN_STATUS.OVERDUE);
  });

  it('un préstamo que vence hoy o después sigue Activo', () => {
    expect(getLoanStatus({ dueDate: today, returnDate: null }, today)).toBe(LOAN_STATUS.ACTIVE);
    expect(getLoanStatus({ dueDate: '2027-01-10', returnDate: null }, today)).toBe(LOAN_STATUS.ACTIVE);
  });

  it('por defecto calcula respecto de "hoy" según el reloj inyectable', () => {
    expect(getLoanStatus({ dueDate: '2026-12-18', returnDate: null })).toBe(LOAN_STATUS.OVERDUE);
  });

  it('isOnLoan y las etiquetas en español', () => {
    expect(isOnLoan({ returnDate: null })).toBe(true);
    expect(isOnLoan({ returnDate: '2026-01-01' })).toBe(false);
    expect(Object.values(LOAN_STATUS_LABELS)).toEqual(['Activo', 'Atrasado', 'Devuelto']);
  });
});
