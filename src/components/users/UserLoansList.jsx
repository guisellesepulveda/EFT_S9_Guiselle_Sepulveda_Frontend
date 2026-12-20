import UserCard from './UserCard';

/** Listado de usuarios, cada uno con sus préstamos. */
export default function UserLoansList({ users }) {
  return (
    <ul className="space-y-4 sm:space-y-6" aria-label="Usuarios">
      {users.map((user) => (
        <UserCard key={user.id} user={user} />
      ))}
    </ul>
  );
}
