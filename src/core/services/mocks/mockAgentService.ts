import { mockDelay } from '../../api/api';
import type { IAgentService } from '../interfaces/IAgentService';
import type {
  AgentLoan,
  AgentLoanDetail,
  OverdueAccount,
  AgentLoanStatus,
  UpdateLoanStatusResponse,
  AgentDashboardStats,
} from '@/src/entities/agent';

const MOCK_ASSIGNED_LOANS: AgentLoan[] = [
  {
    id: 'loan_001',
    customerId: 'usr_001',
    customerName: 'Arjun Kumar',
    customerPhone: '+91 9800000012',
    loanType: 'consumer_durable',
    amount: 50000,
    outstandingAmount: 27492,
    status: 'active',
    disbursedAt: '2023-04-15',
    nextDueDate: '2023-10-15',
  },
  {
    id: 'loan_002',
    customerId: 'usr_002',
    customerName: 'Priya Sharma',
    customerPhone: '+91 9900000023',
    loanType: 'affordable_housing',
    amount: 1500000,
    outstandingAmount: 1420000,
    status: 'active',
    disbursedAt: '2023-03-01',
    nextDueDate: '2023-10-01',
  },
];

const MOCK_OVERDUE: OverdueAccount[] = [
  {
    loanId: 'loan_003',
    customerId: 'usr_003',
    customerName: 'Rajesh Nair',
    customerPhone: '+91 9700000034',
    loanType: 'gold_loan',
    outstandingAmount: 85000,
    daysOverdue: 12,
    lastContactDate: '2023-10-05',
    lastPaymentDate: '2023-08-15',
  },
];

export const mockAgentService: IAgentService = {
  async getAssignedLoans(): Promise<AgentLoan[]> {
    return mockDelay([...MOCK_ASSIGNED_LOANS], 700);
  },

  async getOverdueAccounts(): Promise<OverdueAccount[]> {
    return mockDelay([...MOCK_OVERDUE], 700);
  },

  async getLoanDetail(loanId: string): Promise<AgentLoanDetail> {
    const loan = MOCK_ASSIGNED_LOANS.find((l) => l.id === loanId);
    if (!loan) throw new Error(`Loan ${loanId} not found`);
    return mockDelay<AgentLoanDetail>(
      {
        ...loan,
        customerEmail: 'arjun@example.com',
        panNumber: 'ABCDE****F',
        address: '42, MG Road, Indiranagar, Bangalore 560038',
        emiAmount: 4582,
        tenure: 12,
        interestRate: 14.5,
        bankAccount: 'HDFC ****4521',
        agentRemarks: '',
      },
      500,
    );
  },

  async updateLoanStatus(
    loanId: string,
    status: AgentLoanStatus,
    remarks?: string,
  ): Promise<UpdateLoanStatusResponse> {
    await mockDelay(null, 600);
    return {
      success: true,
      loanId,
      status,
      message: `Loan status updated to ${status}.`,
    };
  },

  async getDashboardStats(): Promise<AgentDashboardStats> {
    return mockDelay<AgentDashboardStats>(
      {
        assignedLoansCount: MOCK_ASSIGNED_LOANS.length,
        overdueAccountsCount: MOCK_OVERDUE.length,
        collectedAmountToday: 9164,
        targetAmountToday: 50000,
        totalOutstanding: 1532492,
      },
      500,
    );
  },
};
