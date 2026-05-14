import React, { useEffect } from 'react';
import { Stack, Redirect, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreen from 'expo-splash-screen';
import { QueryClientProvider, focusManager, onlineManager } from '@tanstack/react-query';
import { ServiceProvider } from '@/src/core/services/ServiceProvider';
import { queryClient } from '@/src/core/query/queryClient';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { AppState, Platform, StyleSheet } from 'react-native';
import { useAuthStore } from '@/src/store/authStore';
import { useUserStore } from '@/src/store/userStore';
import { useKycStore } from '@/src/store/kycStore';
import { useLoanStore } from '@/src/store/loanStore';

SplashScreen.preventAutoHideAsync();

// ---------------------------------------------------------------------------
// AuthGuard
// ---------------------------------------------------------------------------
// Responsibilities:
//   1. Unauthenticated users  → /(auth)/login
//   2. Authenticated users    → /(main)/(tabs)/home  (no KYC check here)
//   3. Authenticated users who land on public/auth routes → home
//
// What this guard does NOT do:
//   • It does NOT check KycStep.  KYC is intent-driven and lives in
//     /(checkout)/_layout.tsx and /(repayment)/_layout.tsx (KycGuard).
// ---------------------------------------------------------------------------
function AuthGuard({ children }: { children: React.ReactNode }) {
  const segments = useSegments();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const firstSegment = segments?.[0] ?? null;
  const inPublicGroup = firstSegment === '(public)';
  const inAuthGroup = firstSegment === '(auth)';
  const isRoot = !firstSegment;

  // 1. Unauthenticated at root → send to landing screen (not login!)
  if (!isAuthenticated && isRoot) {
    return <Redirect href="/(public)" />;
  }

  // 2. Unauthenticated trying to access protected routes → login
  if (!isAuthenticated && !inPublicGroup && !inAuthGroup) {
    return <Redirect href="/(auth)/login" />;
  }

  // 3. Authenticated user lands on public/auth/root routes → go to app
  if (isAuthenticated && (inPublicGroup || inAuthGroup || isRoot)) {
    return <Redirect href="/(main)/(tabs)/home" />;
  }

  return <>{children}</>;
}

// ---------------------------------------------------------------------------
// RootLayout
// ---------------------------------------------------------------------------
export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const authBootstrap = useAuthStore((s) => s.bootstrap);
  const isAuthHydrated = useAuthStore((s) => s.isHydrated);

  const userBootstrap = useUserStore((s) => s.bootstrap);
  const isUserHydrated = useUserStore((s) => s.isHydrated);

  const kycBootstrap = useKycStore((s) => s.bootstrap);
  const isKycHydrated = useKycStore((s) => s.isHydrated);

  const loadGoldLoanNotifyMe = useLoanStore((s) => s.loadGoldLoanNotifyMe);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      try {
        await Promise.all([
          authBootstrap(),
          userBootstrap(),
          kycBootstrap(),
          loadGoldLoanNotifyMe(),
        ]);
      } catch (e) {
        console.warn('[Bootstrap] error:', e);
      } finally {
        if (isMounted) {
          SplashScreen.hideAsync().catch(() => {});
        }
      }
    };
    init();
    return () => {
      isMounted = false;
    };
  }, [authBootstrap, userBootstrap, kycBootstrap, loadGoldLoanNotifyMe]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      focusManager.setFocused(status === 'active');
      if (status === 'active' && Platform.OS !== 'web') {
        onlineManager.setOnline(true);
      }
    });

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const updateOnline = () => onlineManager.setOnline(window.navigator.onLine);
      updateOnline();
      window.addEventListener('online', updateOnline);
      window.addEventListener('offline', updateOnline);
      return () => {
        subscription.remove();
        window.removeEventListener('online', updateOnline);
        window.removeEventListener('offline', updateOnline);
      };
    }

    return () => subscription.remove();
  }, []);

  const isFullyHydrated = isAuthHydrated && isUserHydrated && isKycHydrated;

  useEffect(() => {
    if (fontsLoaded && isFullyHydrated) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, isFullyHydrated]);

  // Safety-net: never leave the splash forever.
  useEffect(() => {
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 4000);
    return () => clearTimeout(t);
  }, []);

  if (!fontsLoaded || !isFullyHydrated) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ServiceProvider>
        <GestureHandlerRootView style={styles.root}>
          <AuthGuard>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(public)" />
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(main)" />
              <Stack.Screen name="(kyc)" />
              <Stack.Screen name="(checkout)" />
              <Stack.Screen name="(repayment)" />
            </Stack>
          </AuthGuard>
        </GestureHandlerRootView>
      </ServiceProvider>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
