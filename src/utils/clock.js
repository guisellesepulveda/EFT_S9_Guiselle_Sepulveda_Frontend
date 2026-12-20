/**
 * Reloj inyectable de la aplicación. Todo cálculo que dependa de "hoy" pasa por clock.now(),
 * de modo que Jest puede mockearlo (jest.spyOn(clock, 'now')) y Cypress fijarlo con cy.clock.
 */
export const clock = {
  now: () => new Date(),
};

/** Devuelve la fecha local como 'YYYY-MM-DD' (por defecto, la de hoy según clock). */
export function toISODate(date = clock.now()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
