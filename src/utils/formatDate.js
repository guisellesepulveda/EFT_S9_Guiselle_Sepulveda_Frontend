const formatter = new Intl.DateTimeFormat('es-CL', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Formatea una fecha 'YYYY-MM-DD' en español de Chile (ej.: "01 dic 2026").
 * Se interpreta en UTC para que la zona horaria del navegador no corra el día.
 * Devuelve "—" si la fecha no existe o no es válida.
 */
export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return '—';
  return formatter.format(date);
}
