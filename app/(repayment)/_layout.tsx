import React, { useEffect } from 'react';
import { Stack, Redirect, useLocalSearchParams, usePathname } from 'expo-router';
import { useKycStore } from '@/src/store/kycStore';
import { KycStep } from '@/src/entities/kyc';

// Repayment screens also require completed KYC (user must have an active loan
// and therefore will have completed KYC at purchase time — but we guard
// defensively here for direct deep-link entry).
function KycGuard({ children }: { children: React.ReactNode }) {
  const kycStep = useKycStore((s) => s.currentStep);
  const isKycHydrated = useKycStore((s) => s.isHydrated);
  const saveIntentDestination = useKycStore((s) => s.saveIntentDestination);
  const pathname = usePathname();
  const params = useLocalSearchParams();
  const paramsKey = JSON.stringify(params);

  const kycComplete = kycStep === KycStep.COMPLETED;

  useEffect(() => {
    if (isKycHydrated && !kycComplete) {
      void saveIntentDestination({ href: pathname, params });
    }
  }, [isKycHydrated, kycComplete, paramsKey, pathname, saveIntentDestination]);

  if (!isKycHydrated) return null;

  if (!kycComplete) {
    return <Redirect href="/(kyc)/permissions" />;
  }

  return <>{children}</>;
}

export default function RepaymentLayout() {
  return (
    <KycGuard>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      />
    </KycGuard>
  );
}
