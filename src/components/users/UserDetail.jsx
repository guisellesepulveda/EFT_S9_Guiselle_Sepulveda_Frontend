import LoanList from './LoanList';
import LoanSummary from './LoanSummary';
import { formatDate } from '../../utils/formatDate';

/** Ficha de un usuario: datos de contacto, totales e historial completo de préstamos. */
export default function UserDetail({ user }) {
  return (
    <div className="space-y-6">
      <section aria-labelledby="datos-usuario" className="rounded-card bg-white p-5 shadow-card ring-1 ring-tinta-900/5">
        <h2 id="datos-usuario" className="text-lg font-semibold text-tinta-900">
          Datos del usuario
        </h2>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-tinta-700">Correo</dt>
            <dd className="font-medium text-tinta-900 break-all">{user.email}</dd>
          </div>
          <div>
            <dt className="text-tinta-700">Socio desde</dt>
            <dd className="font-medium text-tinta-900">{formatDate(user.memberSince)}</dd>
          </div>
          <div>
            <dt className="text-tinta-700">Préstamos</dt>
            <dd className="mt-1">
              <LoanSummary user={user} />
            </dd>
          </div>
        </dl>
      </section>
      <section aria-labelledby="historial" className="rounded-card bg-white p-5 shadow-card ring-1 ring-tinta-900/5">
        <h2 id="historial" className="mb-3 text-lg font-semibold text-tinta-900">
          Historial de préstamos
        </h2>
        <LoanList loans={user.loans} caption={`Historial de préstamos de ${user.name}`} />
      </section>
    </div>
  );
}
