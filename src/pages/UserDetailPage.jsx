import { Link, useParams } from 'react-router';
import PageHeader from '../components/common/PageHeader';
import AsyncContent from '../components/common/AsyncContent';
import UserDetail from '../components/users/UserDetail';
import { useUser } from '../hooks/useUser';

/** Detalle de un usuario (REST GET /api/users/:id); 404 y 400 se muestran con ErrorState. */
export default function UserDetailPage() {
  const { id } = useParams();
  const { status, error, user, retry } = useUser(id);

  return (
    <>
      <Link to="/usuarios" className="mb-4 inline-block text-sm font-medium text-tinta-800 hover:underline">
        ← Volver a usuarios
      </Link>
      <AsyncContent
        status={status}
        error={error}
        onRetry={retry}
        loadingLabel="Cargando usuario…"
        backTo="/usuarios"
        backLabel="Ver todos los usuarios"
      >
        {() => (
          <>
            <PageHeader title={user.name} description={`Usuario ${user.id}`} />
            <UserDetail user={user} />
          </>
        )}
      </AsyncContent>
    </>
  );
}
