/** Aviso (solo desarrollo) de que hay un escenario de error simulado activo vía ?escenario=. */
export default function ScenarioBanner({ scenario }) {
  return (
    <p role="status" className="bg-acento-100 px-4 py-2 text-center text-sm text-acento-700">
      Escenario de error simulado activo: <strong>{scenario}</strong>. El primer intento de cada consulta fallará;
      usa «Reintentar» para recuperarte.
    </p>
  );
}
