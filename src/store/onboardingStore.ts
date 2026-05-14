// ---------------------------------------------------------------------------
// onboardingStore  —  DEPRECATED
// ---------------------------------------------------------------------------
// Re-exports from kycStore so any file that still imports from onboardingStore
// continues to compile without changes.  Remove this file once all call-sites
// have been updated to import from kycStore directly.
// ---------------------------------------------------------------------------

export {
  useKycStore as useOnboardingStore,
} from './kycStore';

// Compatibility alias so `OnboardingStep.COMPLETED` still resolves.
export { KycStep as OnboardingStep } from '../entities/kyc';
