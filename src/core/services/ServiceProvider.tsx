import React, { createContext, useContext, useMemo } from 'react';
import { ILoanService } from './interfaces/ILoanService';
import { IAuthService } from './interfaces/IAuthService';
import { IKYCService } from './interfaces/IKYCService';
import { mockLoanService } from './mocks/mockLoanService';
import { mockAuthService } from './mocks/mockAuthService';
import { mockKYCService } from './mocks/mockKYCService';
import { realLoanService } from './real/realLoanService';
import { realAuthService } from './real/realAuthService';
import { realKYCService } from './real/realKYCService';
import { USE_MOCK } from '../utils/constants';

interface ServiceContextType {
  loanService: ILoanService;
  authService: IAuthService;
  kycService: IKYCService;
}

// 1. Initialized as null to prevent silent bugs
const ServiceContext = createContext<ServiceContextType | null>(null);

interface ServiceProviderProps {
  children: React.ReactNode;
  /** Allows overriding specific services for testing or edge cases */
  services?: Partial<ServiceContextType>;
}

export const ServiceProvider: React.FC<ServiceProviderProps> = ({ children, services }) => {
  // 2. Environment-based configuration relying strictly on Config via constants
  const useMock = USE_MOCK;

  const defaultServices = useMemo<ServiceContextType>(() => ({
    loanService: useMock ? mockLoanService : realLoanService,
    authService: useMock ? mockAuthService : realAuthService,
    kycService: useMock ? mockKYCService : realKYCService,
  }), [useMock]);

  const value = useMemo(() => ({
    ...defaultServices,
    ...services,
  }), [defaultServices, services]);

  return (
    <ServiceContext.Provider value={value}>
      {children}
    </ServiceContext.Provider>
  );
};

// 3. Custom hook with strict null check
export const useServices = (): ServiceContextType => {
  const context = useContext(ServiceContext);
  if (!context) {
    throw new Error('useServices must be used within a ServiceProvider. Did you forget to wrap your app tree?');
  }
  return context;
};
