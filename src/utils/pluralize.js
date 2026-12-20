/**
 * Devuelve la cantidad con la palabra en singular o plural: pluralize(1, 'copia') → "1 copia".
 * Para plurales irregulares se entrega el tercer argumento: pluralize(2, 'préstamo activo', 'préstamos activos').
 */
export function pluralize(count, singular, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}
