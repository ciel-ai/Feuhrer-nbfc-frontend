// Placeholder — replace with your repayment schedule screen.
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/src/core/theme/colors';

export default function RepaymentIndexScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Repayment</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  text: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.textPrimary },
});
