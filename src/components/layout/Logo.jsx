/** Logo propio de "Lecturas para Todos": libro abierto con una hoja (SVG simple, sin copyright). */
export default function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" className="fill-tinta-700" />
      <path d="M12 20c7-3 14-3 20 2v26c-6-5-13-5-20-2z" className="fill-papel-50" />
      <path d="M52 20c-7-3-14-3-20 2v26c6-5 13-5 20-2z" className="fill-papel-100" />
      <path d="M40 10c6 0 10 4 10 10-6 0-10-4-10-10z" className="fill-acento-500" />
    </svg>
  );
}
