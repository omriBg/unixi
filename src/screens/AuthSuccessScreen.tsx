import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppLogo } from '../components/AppLogo';
import { useAuth } from '../state/AuthContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AuthSuccess'>;

export function AuthSuccessScreen(_props: Props) {
  const { user, setAuthenticated } = useAuth();

  useEffect(() => {
    const timeout = setTimeout(() => {
      setAuthenticated(true);
    }, 850);

    return () => clearTimeout(timeout);
  }, [setAuthenticated]);

  return (
    <View style={styles.container}>
      <AppLogo size={56} />
      <Text style={styles.title}>{`You're in`}</Text>
      <Text style={styles.subtitle}>Welcome, {user?.full_name ?? 'User'}.</Text>
      <ActivityIndicator size="small" color="#2563eb" />
      <Text style={styles.hint}>Opening your dashboard…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#166534',
  },
  subtitle: {
    fontSize: 16,
  },
  hint: {
    color: '#52525b',
  },
});
