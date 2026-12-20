const TONES = {
  activo: 'bg-activo-50 text-activo-700 ring-activo-700/25',
  atrasado: 'bg-atrasado-50 text-atrasado-700 ring-atrasado-700/25',
  devuelto: 'bg-devuelto-50 text-devuelto-700 ring-devuelto-700/25',
  acento: 'bg-acento-100 text-acento-700 ring-acento-700/25',
  neutro: 'bg-tinta-50 text-tinta-800 ring-tinta-800/15',
};

/** Etiqueta compacta con color + texto (el color nunca es el único portador de significado). */
export default function Badge({ tone = 'neutro', children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONES[tone]}`}>
      {children}
    </span>
  );
}
