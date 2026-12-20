/**
 * Selector de escenarios de error (solo desarrollo) para demostrar el manejo de errores en vivo:
 *   http://localhost:5173/?escenario=500
 * No usa localStorage: el escenario vive en memoria mientras la pestaña esté abierta.
 */
export const SCENARIO_PARAM = 'escenario';
export const SCENARIOS = Object.freeze(['400', '401', '404', '500', 'network', 'graphql-error']);

/** Función pura: obtiene el escenario válido desde el query string, o null (siempre null fuera de desarrollo). */
export function resolveScenario(search, isDev) {
  if (!isDev) return null;
  const value = new URLSearchParams(search).get(SCENARIO_PARAM);
  return SCENARIOS.includes(value) ? value : null;
}

/**
 * Controla cuándo se aplica el escenario: falla el PRIMER intento de cada operación, para que el botón
 * "Reintentar" demuestre la recuperación. Las peticiones de la misma ráfaga (p. ej., el doble montaje de
 * React StrictMode en desarrollo, que cancela la primera) también fallan; un intento posterior a
 * `burstMs` se considera un reintento y responde normalmente. 'graphql-error' solo afecta a GraphQL.
 */
export const SCENARIO_BURST_MS = 1000;

export function createScenarioController(scenario, { now = () => Date.now(), burstMs = SCENARIO_BURST_MS } = {}) {
  const firstFailureAt = new Map();
  return {
    scenario,
    consume(operationKey, kind) {
      if (!scenario) return null;
      if (scenario === 'graphql-error' && kind !== 'graphql') return null;
      const current = now();
      if (!firstFailureAt.has(operationKey)) firstFailureAt.set(operationKey, current);
      return current - firstFailureAt.get(operationKey) < burstMs ? scenario : null;
    },
  };
}
