/** Pie de página con la autoría y el curso. */
export default function Footer() {
  return (
    <footer className="border-t border-papel-200 bg-papel-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-tinta-800 lg:flex-row lg:items-center lg:justify-between sm:px-6 lg:px-8">
        <p>
          Desarrollado por <strong className="font-semibold">Guiselle Sepúlveda Bustos</strong>
        </p>
        <p>Desarrollo Frontend II (PFY2202) · Duoc UC · Evaluación Final Transversal</p>
      </div>
    </footer>
  );
}
