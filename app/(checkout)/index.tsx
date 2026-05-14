// Placeholder — replace with your checkout confirmation screen.
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/src/core/theme/colors';

export default function CheckoutIndexScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Checkout</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  text: { fontFamily: 'Inter_600SemiBold', fontSize: 18, color: Colors.textPrimary },
});
