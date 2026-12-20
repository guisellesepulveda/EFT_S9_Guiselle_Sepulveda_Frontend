import LoanTable from './LoanTable';
import LoanCardMobile from './LoanCardMobile';

/** Préstamos de un usuario: tabla en tablet/desktop y tarjetas apiladas en móvil. */
export default function LoanList({ loans, caption }) {
  if (loans.length === 0) {
    return <p className="text-sm text-tinta-700">Este usuario no tiene préstamos registrados.</p>;
  }
  return (
    <>
      <LoanTable loans={loans} caption={caption} />
      <ul className="space-y-3 md:hidden" aria-label={caption}>
        {loans.map((loan) => (
          <LoanCardMobile key={loan.id} loan={loan} />
        ))}
      </ul>
    </>
  );
}
