/**
 * Fecha de referencia ("hoy") de los datos mock.
 * Jest la usa al mockear clock.now() y Cypress al fijar el reloj con cy.clock,
 * para que los estados de préstamo (Activo/Atrasado/Devuelto) sean deterministas.
 */
export const FECHA_REFERENCIA = '2026-12-19';

/** Mediodía local de la fecha de referencia (evita desfases por zona horaria). */
export function referenceNow() {
  const [year, month, day] = FECHA_REFERENCIA.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}
