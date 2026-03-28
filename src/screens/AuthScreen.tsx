import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppLogo } from '../components/AppLogo';
import { validatePassword } from '../services/api';
import { useAuth } from '../state/AuthContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

export function AuthScreen({ navigation }: Props) {
  const { user, apiBaseUrl, appId, setAuthError } = useAuth();
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(
    () => () => {
      setPassword('');
    },
    []
  );

  const onSubmit = async () => {
    if (!user || isSubmitting) {
      return;
    }

    if (!password.trim()) {
      setError('Password is required');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      const result = await validatePassword({
        user_id: user.user_id,
        password: password.trim(),
      }, {
        baseUrl: apiBaseUrl,
        appId,
      });

      if (result.authenticated) {
        setAuthError(null);
        navigation.replace('AuthSuccess');
        return;
      }

      const backendError = result.error ?? 'Authentication failed';
      setAuthError(backendError);
      navigation.replace('AuthError');
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'Authentication failed';
      setAuthError(message);
      navigation.replace('AuthError');
    } finally {
      setIsSubmitting(false);
      setPassword('');
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No user context. Please scan a QR code first.</Text>
        <TouchableOpacity onPress={() => navigation.replace('QrScan')} style={styles.button}>
          <Text style={styles.buttonText}>Back to QR Scan</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AppLogo size={48} />
        <View style={styles.card}>
          <Text style={styles.step}>Step 2 of 2</Text>
          <Text style={styles.title}>Sign in</Text>
          <Text style={styles.description}>
            {user.full_name} — enter your password to continue.
          </Text>

          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user.email}</Text>

          <Text style={styles.label}>Password</Text>
          <TextInput
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            editable={!isSubmitting}
            placeholder="Enter password"
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={onSubmit}
            textContentType="password"
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <TouchableOpacity
            onPress={onSubmit}
            style={[styles.button, isSubmitting ? styles.buttonDisabled : null]}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Continue</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 20,
    gap: 8,
    shadowColor: '#0f172a',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
  step: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563eb',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
  },
  description: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 6,
  },
  label: {
    fontWeight: '600',
    fontSize: 13,
    color: '#334155',
    marginTop: 4,
  },
  value: {
    fontSize: 16,
    marginBottom: 8,
    color: '#0f172a',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  button: {
    marginTop: 8,
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  errorText: {
    color: '#dc2626',
  },
});
