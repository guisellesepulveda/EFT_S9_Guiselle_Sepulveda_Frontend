import { Link, Outlet } from 'react-router';
import Logo from './Logo';
import Navbar from './Navbar';
import Footer from './Footer';

/** Estructura común de todas las páginas: enlace de salto, header con logo y navegación, main y footer. */
export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-papel-50 text-tinta-950">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-tinta-900"
      >
        Saltar al contenido
      </a>
      <header className="relative bg-tinta-900 shadow-elevado">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 rounded-lg text-white">
            <Logo />
            <span className="font-serif text-lg font-semibold leading-tight sm:text-xl">Lecturas para Todos</span>
          </Link>
          <Navbar />
        </div>
      </header>
      <main id="contenido" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
