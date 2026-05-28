import api from '../../api/api';
import type { IAgentService } from '../interfaces/IAgentService';
import type {
  AgentLoan,
  AgentLoanDetail,
  OverdueAccount,
  AgentLoanStatus,
  UpdateLoanStatusResponse,
  AgentDashboardStats,
} from '@/src/entities/agent';

export const realAgentService: IAgentService = {
  async getAssignedLoans(): Promise<AgentLoan[]> {
    const response = await api.get<AgentLoan[]>('/agent/loans');
    return response.data;
  },

  async getOverdueAccounts(): Promise<OverdueAccount[]> {
    const response = await api.get<OverdueAccount[]>('/agent/overdue');
    return response.data;
  },

  async getLoanDetail(loanId: string): Promise<AgentLoanDetail> {
    const response = await api.get<AgentLoanDetail>(`/agent/loans/${loanId}`);
    return response.data;
  },

  async updateLoanStatus(
    loanId: string,
    status: AgentLoanStatus,
    remarks?: string,
  ): Promise<UpdateLoanStatusResponse> {
    const response = await api.patch<UpdateLoanStatusResponse>(
      `/agent/loans/${loanId}/status`,
      { status, ...(remarks !== undefined ? { remarks } : {}) },
    );
    return response.data;
  },

  async getDashboardStats(): Promise<AgentDashboardStats> {
    const response = await api.get<AgentDashboardStats>('/agent/dashboard');
    return response.data;
  },
};
