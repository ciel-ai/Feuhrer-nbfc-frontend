import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import { Colors } from '@/src/core/theme/colors';
import { Typography } from '@/src/core/theme/typography';
import { Spacing } from '@/src/core/theme/spacing';
import { Header } from '@/src/shared/components/common/Header';
import { Button } from '@/src/shared/components/common/Button';
import { SuccessIcon } from '@/src/shared/components/common/SuccessIcon';
import { useUserStore } from '@/src/store/userStore';
import { useKycOrchestrator } from '@/src/features/kyc/hooks/useKycOrchestrator';
import { useKycAnalytics } from '@/src/features/kyc/analytics/useKycAnalytics';
import { KycStep } from '@/src/entities/kyc';

export default function PANSuccessScreen() {
  const [showButton, setShowButton] = useState(false);
  const buttonOpacity = useSharedValue(0);

  const { submitStep } = useKycOrchestrator();
  const { trackStepViewed } = useKycAnalytics();

  React.useEffect(() => {
    trackStepViewed(KycStep.AADHAAR); // pan-success maps to AADHAAR step in our mock resolvers
  }, [trackStepViewed]);

  const buttonAnimStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
  }));

  const handleAnimationComplete = () => {
    setShowButton(true);
    buttonOpacity.value = withDelay(100, withTiming(1, { duration: 400 }));
  };

  const handleContinue = async () => {
    // Rely on orchestrator for completion logic and intent restoration
    await submitStep(KycStep.AADHAAR);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header showBack />

      <View style={styles.content}>
        <SuccessIcon size={100} onAnimationComplete={handleAnimationComplete} />

        <Text style={styles.title}>PAN verified successfully</Text>
        <Text style={styles.subtitle}>
          Your identity has been confirmed. You can now continue with the application.
        </Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status</Text>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Verified</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>KYC Level</Text>
            <Text style={styles.infoValue}>Basic — PAN Verified</Text>
          </View>
        </View>
      </View>

      <Animated.View style={[styles.footer, buttonAnimStyle]}>
        {showButton && (
          <Button title="Continue" onPress={handleContinue} />
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.lg,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  infoCard: {
    width: '100%',
    backgroundColor: Colors.backgroundLight,
    borderRadius: 12,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  infoLabel: { ...Typography.body, color: Colors.textSecondary },
  infoValue: { ...Typography.bodyMedium, color: Colors.textPrimary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  statusText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: Colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  footer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.md,
  },
});
