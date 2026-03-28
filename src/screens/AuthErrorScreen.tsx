import { CommonActions } from '@react-navigation/native';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppLogo } from '../components/AppLogo';
import { useAuth } from '../state/AuthContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AuthError'>;

export function AuthErrorScreen({ navigation }: Props) {
  const { authError, resetSession } = useAuth();

  const goTryAgain = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: 'QrScan' }, { name: 'Auth' }],
      })
    );
  };

  const goNewQr = () => {
    resetSession();
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'QrScan' }],
      })
    );
  };

  return (
    <View style={styles.container}>
      <AppLogo size={48} />
      <View style={styles.card}>
        <Text style={styles.title}>{`Couldn't verify`}</Text>
        <Text style={styles.description}>{authError ?? 'Invalid credentials'}</Text>
        <TouchableOpacity onPress={goTryAgain} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>Try again</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={goNewQr} style={styles.primaryButton}>
          <Text style={styles.primaryText}>Scan new QR</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
    backgroundColor: '#f1f5f9',
  },
  card: {
    gap: 14,
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 20,
    shadowColor: '#991b1b',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#991b1b',
  },
  description: {
    fontSize: 16,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryText: {
    color: '#fff',
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryText: {
    color: '#111827',
    fontWeight: '600',
  },
});
