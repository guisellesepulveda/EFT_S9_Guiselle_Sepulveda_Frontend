import { useState } from 'react';
import { NavLink } from 'react-router';

export const NAV_ITEMS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/usuarios', label: 'Usuarios' },
  { to: '/libros', label: 'Libros' },
];

const linkClass = ({ isActive }) =>
  [
    'block rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-papel-50 text-tinta-900 shadow-card'
      : 'text-tinta-50 hover:bg-tinta-700 hover:text-white',
  ].join(' ');

/** Navegación principal con NavLink (estado activo visible + aria-current) y menú desplegable en móvil. */
export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav aria-label="Principal" className="flex flex-col items-end md:flex-row md:items-center">
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-tinta-50 hover:bg-tinta-700 md:hidden"
        aria-expanded={open}
        aria-controls="menu-principal"
        onClick={() => setOpen((value) => !value)}
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
        Menú
      </button>
      <ul
        id="menu-principal"
        className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full z-20 flex-col gap-1 bg-tinta-900 px-4 pb-4 shadow-elevado md:static md:flex md:flex-row md:gap-2 md:bg-transparent md:p-0 md:shadow-none`}
      >
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} end={item.end} className={linkClass} onClick={() => setOpen(false)}>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
