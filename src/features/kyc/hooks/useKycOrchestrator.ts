import { useCallback } from 'react';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { useKycStore } from '@/src/store/kycStore';
import { kycApi } from '../api/kycApi';
import { useKycAnalytics } from '../analytics/useKycAnalytics';
import { 
  resolveNextKycStep, 
  resolveCapabilities, 
  resolveFailureStrategy, 
  resolveNavigation 
} from '../resolvers/kycResolvers';
import { 
  KycStep, 
  KycStatus, 
  KycIntentDestination, 
  KycBackendResponse,
  KycStepPayload
} from '@/src/entities/kyc';

interface UseKycOrchestratorOptions {
  intentDestination?: KycIntentDestination;
  onComplete?: () => void | Promise<void>;
}

export function useKycOrchestrator(options: UseKycOrchestratorOptions = {}) {
  const { intentDestination, onComplete } = options;
  
  const store = useKycStore();
  const analytics = useKycAnalytics();

  const isKycComplete = store.status === KycStatus.COMPLETED;

  /**
   * 1. triggerKyc
   * Starts the flow or goes straight to completion action.
   */
  const triggerKyc = useCallback(async () => {
    if (isKycComplete) {
      await onComplete?.();
      return;
    }

    if (intentDestination) {
      store.saveIntentDestination(intentDestination);
    }

    analytics.trackStarted();
    
    // Begin flow by setting status and navigating to first step
    store.setEngineState({ status: KycStatus.IN_PROGRESS, currentStep: KycStep.PERMISSIONS });
    
    const initialRoute = resolveNavigation(KycStep.PERMISSIONS);
    if (initialRoute) {
      router.push(initialRoute);
    }
  }, [isKycComplete, intentDestination, onComplete, store, analytics]);


  /**
   * 2. submitStep Mutation
   * Sends payload to backend, resolves state, updates store, and navigates.
   */
  const submitMutation = useMutation<KycBackendResponse, Error, { step: KycStep; payload?: any }>({
    mutationFn: async ({ step, payload }) => {
      return await kycApi.submitStep(step, payload as any);
    },
    onSuccess: (response: KycBackendResponse, variables) => {
      // Extract resolutions
      const nextStep = resolveNextKycStep(response);
      const capabilities = resolveCapabilities(response);
      const failure = resolveFailureStrategy(response);

      // Update Store
      store.setEngineState({
        status: response.status,
        currentStep: nextStep,
        capabilities,
        failure,
      });

      // Track Analytics
      if (response.status === KycStatus.FAILED) {
        analytics.trackStepFailed(variables.step, failure?.type || 'UNKNOWN', failure?.message);
        // Handle failure routing (e.g., stay on screen or go to retry screen)
        // For MVP, we might stay on current screen
        return;
      }

      analytics.trackStepCompleted(variables.step);

      if (response.status === KycStatus.COMPLETED) {
        analytics.trackCompleted();
        handleCompletion();
        return;
      }

      // Resolve Navigation
      const nextRoute = resolveNavigation(nextStep);
      if (nextRoute) {
        // Track the view of the next step
        analytics.trackStepViewed(nextStep);
        router.push(nextRoute);
      }
    },
    onError: (error, variables) => {
      analytics.trackStepFailed(variables.step, 'NETWORK_ERROR', error.message);
    }
  });

  const submitStep = useCallback(<T extends KycStep>(step: T, payload?: KycStepPayload<T>) => {
    // @ts-ignore - React query mutation variable typing
    return submitMutation.mutateAsync({ step, payload });
  }, [submitMutation]);

  /**
   * 3. Resume / Recover Session
   */
  const resumeSession = useCallback(() => {
    if (store.status === KycStatus.IN_PROGRESS && store.currentStep) {
      const route = resolveNavigation(store.currentStep);
      if (route) {
        analytics.trackStepViewed(store.currentStep);
        router.push(route);
      }
    }
  }, [store.status, store.currentStep, analytics]);

  /**
   * Internals
   */
  const handleCompletion = useCallback(async () => {
    const dest = store.consumeIntentDestination();
    
    if (dest) {
      // Use router.replace to restore intent, removing KYC from stack
      router.replace({ pathname: dest.href as any, params: dest.params });
    } else {
      // Default fallback
      router.replace('/(main)/(tabs)/home');
    }

    if (onComplete) {
      await onComplete();
    }
  }, [store, onComplete]);


  return {
    isKycComplete,
    isSubmitting: submitMutation.isPending,
    triggerKyc,
    submitStep,
    resumeSession,
    capabilities: store.capabilities,
  };
}
