import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors } from '@/src/core/theme/colors';
import { Typography } from '@/src/core/theme/typography';
import { Spacing } from '@/src/core/theme/spacing';
import { LoadingSpinner } from '@/src/shared/components/common/LoadingSpinner';
import { Button } from '@/src/shared/components/common/Button';
import { useKycOrchestrator } from '@/src/features/kyc/hooks/useKycOrchestrator';
import { KycStep } from '@/src/entities/kyc';

export default function PANVerifyingScreen() {
  const { pan } = useLocalSearchParams<{ pan: string }>();
  const { submitStep } = useKycOrchestrator();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isMountedRef = useRef(true);
  const hasStartedRef = useRef(false);

  const runVerification = useCallback(async () => {
    if (!pan) {
      setErrorMessage('PAN number missing. Please go back and enter it again.');
      return;
    }
    try {
      setErrorMessage(null);
      await submitStep(KycStep.PAN, { panNumber: pan });
    } catch {
      if (isMountedRef.current) {
        setErrorMessage('PAN verification failed. Please check your connection and retry.');
      }
    }
  }, [pan, submitStep]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    void runVerification();
  }, [runVerification]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Spinner with icon overlay */}
        <View style={styles.spinnerContainer}>
          <LoadingSpinner size={80} color={Colors.primary} thickness={5} />
          <View style={styles.iconOverlay}>
            <Text style={styles.lockIcon}>🔐</Text>
          </View>
        </View>

        <Text style={styles.title}>Verifying your PAN details</Text>
        <Text style={styles.subtitle}>
          {errorMessage
            ? errorMessage
            : "This usually takes a few seconds.\nPlease do not close the app."}
        </Text>

        {errorMessage && (
          <Button
            title="Retry Verification"
            onPress={() => {
              hasStartedRef.current = true;
              void runVerification();
            }}
            style={styles.retryButton}
          />
        )}

        <View style={styles.securityBadges}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>🔒 SECURE NBFC VERIFICATION</Text>
          </View>
          <View style={styles.badge}>
            <View style={styles.dot} />
            <Text style={styles.badgeText}>API LINK ESTABLISHED</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  spinnerContainer: {
    position: 'relative',
    marginBottom: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIcon: {
    fontSize: 28,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xxl,
  },
  securityBadges: {
    alignItems: 'center',
    gap: Spacing.sm,
    position: 'absolute',
    bottom: Spacing.xxl,
  },
  retryButton: {
    marginTop: Spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  badgeText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    color: Colors.textDisabled,
    letterSpacing: 0.5,
  },
});
