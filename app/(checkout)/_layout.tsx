import React, { useEffect } from 'react';
import { Stack, Redirect, useLocalSearchParams, usePathname } from 'expo-router';
import { useKycStore } from '@/src/store/kycStore';
import { KycStep } from '@/src/entities/kyc';

// ---------------------------------------------------------------------------
// KycGuard — intent-driven KYC gate
// ---------------------------------------------------------------------------
// Any screen nested under (checkout)/ is purchase-intent gated.
// If the user's KYC is not complete:
//   1. Save their current destination so we can restore it after KYC.
//   2. Redirect them to /(kyc)/permissions to begin the flow.
//
// Once KYC completes, pan-success.tsx calls consumeIntentDestination()
// and routes back here automatically.
// ---------------------------------------------------------------------------
function KycGuard({ children }: { children: React.ReactNode }) {
  const kycStep = useKycStore((s) => s.currentStep);
  const isKycHydrated = useKycStore((s) => s.isHydrated);
  const saveIntentDestination = useKycStore((s) => s.saveIntentDestination);
  const pathname = usePathname();
  const params = useLocalSearchParams();
  const paramsKey = JSON.stringify(params);

  const kycComplete = kycStep === KycStep.COMPLETED;

  useEffect(() => {
    // Save intent before the redirect fires so pan-success can restore it.
    if (isKycHydrated && !kycComplete) {
      void saveIntentDestination({ href: pathname, params });
    }
  }, [isKycHydrated, kycComplete, paramsKey, pathname, saveIntentDestination]);

  // Wait for store hydration before making any routing decision.
  if (!isKycHydrated) return null;

  if (!kycComplete) {
    return <Redirect href="/(kyc)/permissions" />;
  }

  return <>{children}</>;
}

export default function CheckoutLayout() {
  return (
    <KycGuard>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_bottom',
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      />
    </KycGuard>
  );
}
