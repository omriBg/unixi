import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../state/AuthContext';

export function BackToQrScanButton() {
  const { resetSession } = useAuth();

  return (
    <TouchableOpacity
      style={styles.btn}
      onPress={resetSession}
      accessibilityRole="button"
      accessibilityLabel="Back to QR scan"
      accessibilityHint="Signs out and opens the QR scanner"
    >
      <Ionicons name="qr-code-outline" size={20} color="#1d4ed8" />
      <Text style={styles.text}>Back to QR scan</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#93c5fd',
    backgroundColor: '#eff6ff',
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1d4ed8',
  },
});
