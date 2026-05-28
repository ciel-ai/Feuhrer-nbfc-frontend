import type {
  AgentLoan,
  AgentLoanDetail,
  OverdueAccount,
  AgentLoanStatus,
  UpdateLoanStatusResponse,
  AgentDashboardStats,
} from '@/src/entities/agent';

export interface IAgentService {
  getAssignedLoans(): Promise<AgentLoan[]>;
  getOverdueAccounts(): Promise<OverdueAccount[]>;
  getLoanDetail(loanId: string): Promise<AgentLoanDetail>;
  updateLoanStatus(loanId: string, status: AgentLoanStatus, remarks?: string): Promise<UpdateLoanStatusResponse>;
  getDashboardStats(): Promise<AgentDashboardStats>;
}
