import { createInstrumenter } from 'istanbul-lib-instrument';
import { decode, encode } from '@jridgewell/sourcemap-codec';

/**
 * Herramienta de build (no es código de la app): instrumentador para vite-plugin-istanbul.
 *
 * El JSX lo transforma oxc, cuyo sourcemap no tiene segmentos en líneas de cierre como `});`.
 * nyc descarta al remapear cualquier sentencia que termine en una línea sin segmentos, y los
 * componentes cuyo cuerpo es un solo `return <JSX/>` aparecían con 0/0 sentencias.
 * Rellenamos cada línea vacía con el último segmento mapeado anterior, de modo que nyc
 * pueda ubicar el final de esas sentencias en el archivo original.
 */
export function fillSourceMapGaps(map) {
  let lastMapped = null;
  const lines = decode(map.mappings).map((segments) => {
    const mapped = segments.filter((segment) => segment.length >= 4);
    if (mapped.length > 0) {
      lastMapped = mapped[mapped.length - 1];
      return segments;
    }
    return lastMapped ? [[0, lastMapped[1], lastMapped[2], lastMapped[3]]] : segments;
  });
  return { ...map, mappings: encode(lines) };
}

export function createE2eInstrumenter() {
  const instrumenter = createInstrumenter({
    coverageGlobalScope: 'globalThis',
    coverageGlobalScopeFunc: false,
    preserveComments: true,
    produceSourceMap: true,
    autoWrap: true,
    esModules: true,
    compact: false,
  });
  return {
    instrumentSync: (code, filename, inputSourceMap) =>
      instrumenter.instrumentSync(code, filename, inputSourceMap ? fillSourceMapGaps(inputSourceMap) : inputSourceMap),
    lastSourceMap: () => instrumenter.lastSourceMap(),
    get fileCoverage() {
      return instrumenter.fileCoverage;
    },
  };
}
