import { createSelector } from '@reduxjs/toolkit';
import { getLoanStatus, LOAN_STATUS } from '../../utils/loanStatus';
import { createEntry } from '../asyncEntry';

const EMPTY_ENTRY = Object.freeze(createEntry());

/** Agrega el estado calculado a cada préstamo y los totales por estado. */
export function withLoanSummary(user) {
  const loans = user.loans.map((loan) => ({ ...loan, status: getLoanStatus(loan) }));
  const count = (status) => loans.filter((loan) => loan.status === status).length;
  return {
    ...user,
    loans,
    activeCount: count(LOAN_STATUS.ACTIVE),
    overdueCount: count(LOAN_STATUS.OVERDUE),
    returnedCount: count(LOAN_STATUS.RETURNED),
  };
}

export const selectUsersEntry = (state) => state.users.list;

export const selectUsersWithLoans = createSelector([(state) => state.users.list.data], (users) =>
  (users ?? []).map(withLoanSummary),
);

export const selectUserEntry = (state, id) => state.users.detailById[id] ?? EMPTY_ENTRY;

export const selectUserDetail = createSelector([(state, id) => selectUserEntry(state, id).data], (user) =>
  user ? withLoanSummary(user) : null,
);
