import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/src/core/theme/colors';
import { Spacing, BorderRadius, Shadow } from '@/src/core/theme/spacing';
import { Header } from '@/src/shared/components/common/Header';
import { Button } from '@/src/shared/components/common/Button';
import { calculateEMI, formatCurrency, sanitizeInput } from '@/src/core/utils/formatters';
import { TENURE_OPTIONS } from '@/src/core/utils/constants';
import { useServices } from '@/src/core/services/ServiceProvider';
import { useKycOrchestrator } from '@/src/features/kyc/hooks/useKycOrchestrator';

const INTEREST_RATE = 0; // 0% for festive offer (subvention model)
const PROCESSING_FEE = 199;

export default function ConsumerDurableLoanScreen() {
  const [amount, setAmount] = useState('50000');
  const [tenure, setTenure] = useState(12);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { loanService } = useServices();
  const isMountedRef = useRef(true);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const numericAmount = useMemo(() => {
    const parsed = parseInt(amount.replace(/,/g, ''), 10);
    return isNaN(parsed) ? 0 : parsed;
  }, [amount]);

  const emi = useMemo(() => {
    if (numericAmount <= 0) return 0;
    return calculateEMI(numericAmount, INTEREST_RATE, tenure);
  }, [numericAmount, tenure]);

  // ---------------------------------------------------------------------------
  // The actual loan application logic — only runs after KYC is confirmed.
  // ---------------------------------------------------------------------------
  const handleApply = async () => {
    if (numericAmount < 5000) {
      Alert.alert('Invalid Amount', 'Minimum loan amount is ₹5,000');
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await loanService.applyLoan({
        type: 'consumer_durable',
        amount: numericAmount,
        tenure,
        purpose: 'Consumer Electronics',
      });
      if (!isMountedRef.current) return;
      Alert.alert('Application Submitted!', result.message);
    } catch {
      if (isMountedRef.current) {
        setErrorMessage('Failed to submit application. Please try again.');
        Alert.alert('Error', 'Failed to submit application. Please try again.');
      }
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  };

  // ---------------------------------------------------------------------------
  // KYC orchestration
  // If KYC is not done, pressing "Apply Now" saves intent and starts KYC.
  // If KYC is done, it calls handleApply directly.
  // ---------------------------------------------------------------------------
  const { isKycComplete, triggerKyc } = useKycOrchestrator({
    // After KYC, land on the checkout group (guarded by KycGuard).
    intentDestination: { href: '/(checkout)' },
    // Called directly when KYC is already complete.
    onComplete: handleApply,
  });

  const features = [
    { icon: 'flash' as const, label: 'Instant Approval' },
    { icon: 'pricetag' as const, label: 'No-Cost EMI' },
    { icon: 'document-text' as const, label: 'Minimal Docs' },
  ];

  const eligibility = [
    { label: 'Age', value: '21–60 years' },
    { label: 'Income', value: 'Min. ₹15K/month' },
    { label: 'Employment', value: 'Salaried / Self-employed' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Consumer Durable Loan" showBack />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Festive offer banner */}
        <View style={styles.offerBanner}>
          <Ionicons name="star" size={16} color={Colors.gold} />
          <Text style={styles.offerText}>Festive Offer: 0% Interest • No Hidden Charges</Text>
        </View>

        {/* EMI Calculator */}
        <View style={[styles.card, Shadow.small]}>
          <Text style={styles.cardTitle}>Loan Amount</Text>

          <View style={styles.amountRow}>
            <Text style={styles.rupeeSign}>₹</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={(t) => setAmount(sanitizeInput(t.replace(/\D/g, '')))}
              keyboardType="numeric"
              maxLength={7}
            />
          </View>

          <Text style={styles.sectionLabel}>Select Tenure</Text>
          <View style={styles.tenureGrid}>
            {TENURE_OPTIONS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.tenureChip, tenure === t && styles.tenureChipActive]}
                onPress={() => setTenure(t)}
              >
                <Text style={[styles.tenureText, tenure === t && styles.tenureTextActive]}>
                  {t}M
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.emiSummary}>
            <View style={styles.emiRow}>
              <Text style={styles.emiLabel}>Monthly EMI</Text>
              <Text style={styles.emiValue}>{formatCurrency(emi)}</Text>
            </View>
            <View style={styles.emiRow}>
              <Text style={styles.emiLabel}>Processing Fee</Text>
              <Text style={styles.emiValue}>{formatCurrency(PROCESSING_FEE)} + GST</Text>
            </View>
            <View style={styles.emiRow}>
              <Text style={styles.emiLabel}>Interest Rate</Text>
              <Text style={[styles.emiValue, { color: Colors.success }]}>0% p.a.</Text>
            </View>
          </View>
        </View>

        {/* Features */}
        <View style={styles.featuresRow}>
          {features.map((f) => (
            <View key={f.label} style={styles.featureItem}>
              <Ionicons name={f.icon} size={20} color={Colors.primary} />
              <Text style={styles.featureLabel}>{f.label}</Text>
            </View>
          ))}
        </View>

        {/* Eligibility */}
        <View style={[styles.card, Shadow.small]}>
          <Text style={styles.cardTitle}>Eligibility</Text>
          {eligibility.map((e, i) => (
            <View key={e.label} style={[styles.eligRow, i < eligibility.length - 1 && styles.eligDivider]}>
              <Text style={styles.eligLabel}>{e.label}</Text>
              <Text style={styles.eligValue}>{e.value}</Text>
            </View>
          ))}
        </View>

        {/* KYC status hint — only shown if KYC is not done */}
        {!isKycComplete && (
          <View style={styles.kycHint}>
            <Ionicons name="information-circle" size={16} color={Colors.primary} />
            <Text style={styles.kycHintText}>
              You'll need to complete a quick identity verification before applying.
            </Text>
          </View>
        )}
        {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={isKycComplete ? 'Apply Now' : 'Apply Now — Verify Identity'}
          onPress={triggerKyc}
          loading={isLoading}
          disabled={isLoading}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.backgroundLight },
  content: { padding: Spacing.md, gap: Spacing.md },
  offerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.goldLight,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  offerText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: Colors.goldDark },
  card: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: { fontFamily: 'Inter_700Bold', fontSize: 15, color: Colors.textPrimary, marginBottom: Spacing.md },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  rupeeSign: { fontFamily: 'Inter_700Bold', fontSize: 28, color: Colors.primary, marginRight: 4 },
  amountInput: {
    flex: 1,
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    color: Colors.primary,
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
    paddingBottom: 4,
  },
  sectionLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.sm },
  tenureGrid: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  tenureChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  tenureChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  tenureText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: Colors.textSecondary },
  tenureTextActive: { color: Colors.primary },
  emiSummary: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.md, gap: Spacing.sm },
  emiRow: { flexDirection: 'row', justifyContent: 'space-between' },
  emiLabel: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary },
  emiValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.textPrimary },
  featuresRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: Spacing.sm },
  featureItem: { alignItems: 'center', gap: 6 },
  featureLabel: { fontFamily: 'Inter_500Medium', fontSize: 11, color: Colors.textSecondary, textAlign: 'center' },
  eligRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.sm },
  eligDivider: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  eligLabel: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.textSecondary },
  eligValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.textPrimary },
  kycHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  kycHintText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.primary, flex: 1, lineHeight: 18 },
  errorText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: Colors.error,
    textAlign: 'center',
  },
  footer: {
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
});
