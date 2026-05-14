import { Stack } from 'expo-router';

// ---------------------------------------------------------------------------
// KYC Layout
// ---------------------------------------------------------------------------
// This group is entered ONLY via intent-driven navigation from the KycGuard
// (see (checkout)/_layout.tsx and (repayment)/_layout.tsx).
// Users are never routed here automatically on login.
// ---------------------------------------------------------------------------
export default function KycLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: '#FFFFFF' },
      }}
    />
  );
}
