import { mockDelay } from '../../api/api';
import type { ILoanService } from '../interfaces/ILoanService';
import type { Loan, EMISchedule, LoanApplication, ApplyLoanResponse } from '@/src/entities/loan';

const MOCK_ACTIVE_LOANS: Loan[] = [
  {
    id: 'loan_001',
    type: 'consumer_durable',
    amount: 50000,
    emi: 4582,
    tenure: 12,
    status: 'active',
    disbursedAt: '2023-04-15',
    nextDueDate: '2023-10-15',
    outstandingAmount: 27492,
    applicationStatus: 'repayment',
    bankAccount: 'HDFC ****4521',
  },
];

const MOCK_EMI_SCHEDULE: EMISchedule[] = [
  {
    id: 'emi_001',
    loanId: 'loan_001',
    dueDate: '2023-10-15',
    amount: 4582,
    principal: 3832,
    interest: 750,
    status: 'pending',
  },
  {
    id: 'emi_002',
    loanId: 'loan_001',
    dueDate: '2023-09-15',
    amount: 4582,
    principal: 3780,
    interest: 802,
    status: 'paid',
    paidAt: '2023-09-14',
  },
];

export const mockLoanService: ILoanService = {
  async getActiveLoans() {
    return mockDelay(MOCK_ACTIVE_LOANS, 800);
  },

  async getLoanById(id) {
    const loan = MOCK_ACTIVE_LOANS.find((l) => l.id === id);
    if (!loan) throw new Error('Loan not found');
    return mockDelay(loan, 500);
  },

  async getEMISchedule(loanId) {
    return mockDelay(MOCK_EMI_SCHEDULE.filter((e) => e.loanId === loanId), 600);
  },

  async applyLoan(application) {
    return mockDelay<ApplyLoanResponse>({
      success: true,
      applicationId: 'app_' + Date.now(),
      message: 'Application submitted successfully! We will review it shortly.',
    }, 1500);
  },

  async registerGoldLoanNotification(userId) {
    await mockDelay(null, 500);
  },
};
