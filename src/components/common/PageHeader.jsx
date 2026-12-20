import { useEffect } from 'react';

/** Encabezado de página (h1 + descripción) que además actualiza el título de la pestaña. */
export default function PageHeader({ title, description, children }) {
  useEffect(() => {
    document.title = `${title} · Lecturas para Todos`;
  }, [title]);

  return (
    <div className="mb-6 flex flex-col gap-3 sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-tinta-900 sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-tinta-700 sm:text-base">{description}</p>}
      </div>
      {children}
    </div>
  );
}
