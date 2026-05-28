// ---------------------------------------------------------------------------
// Agent Entities  (field-agent / collection-agent portal)
// ---------------------------------------------------------------------------

import type { LoanStatus, LoanType } from './loan';

export interface AgentDashboardStats {
  assignedLoansCount: number;
  overdueAccountsCount: number;
  /** Sum of all payments collected today by this agent. */
  collectedAmountToday: number;
  /** Daily collection target assigned to this agent. */
  targetAmountToday: number;
  totalOutstanding: number;
}

export interface AgentLoan {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  loanType: LoanType;
  amount: number;
  outstandingAmount: number;
  status: LoanStatus;
  disbursedAt: string;
  nextDueDate?: string;
}

export interface AgentLoanDetail extends AgentLoan {
  customerEmail?: string;
  panNumber?: string; // masked (e.g. ABCDE****F)
  address?: string;
  emiAmount: number;
  tenure: number;
  interestRate: number;
  bankAccount?: string;
  agentRemarks?: string;
}

export interface OverdueAccount {
  loanId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  loanType: LoanType;
  outstandingAmount: number;
  daysOverdue: number;
  lastContactDate?: string;
  lastPaymentDate?: string;
}

/** Subset of LoanStatus usable by a field agent. */
export type AgentLoanStatus = 'active' | 'overdue' | 'closed' | 'npa';

export interface UpdateLoanStatusRequest {
  status: AgentLoanStatus;
  remarks?: string;
}

export interface UpdateLoanStatusResponse {
  success: boolean;
  loanId: string;
  status: AgentLoanStatus;
  message: string;
}
