import { CameraView, useCameraPermissions } from 'expo-camera';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  InteractionManager,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLogo } from '../components/AppLogo';
import { API_BASE_URL, fetchHealth, resolveQrToken } from '../services/api';
import { useAuth } from '../state/AuthContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'QrScan'>;

type ParsedQrPayload = {
  qrToken: string;
  apiBaseUrl?: string;
  appId?: string;
};

function asCleanString(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function parseQrData(rawValue: string): ParsedQrPayload {
  const raw = rawValue.trim();
  if (!raw) {
    throw new Error('QR is empty');
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    json = undefined;
  }

  if (json !== undefined && json !== null && typeof json === 'object' && !Array.isArray(json)) {
    const parsed = json as Record<string, unknown>;
    const qrToken = asCleanString(parsed.qr_token) ?? asCleanString(parsed.token);
    if (!qrToken) {
      throw new Error('QR JSON must include qr_token or token');
    }
    return {
      qrToken,
      apiBaseUrl:
        asCleanString(parsed.api_base_url) ??
        asCleanString(parsed.backend_url) ??
        asCleanString(parsed.base_url),
      appId: asCleanString(parsed.app_id),
    };
  }

  let asUrl: URL;
  try {
    asUrl = new URL(raw);
  } catch {
    return { qrToken: raw };
  }

  const urlToken = asCleanString(
    asUrl.searchParams.get('qr_token') ?? asUrl.searchParams.get('token')
  );
  if (!urlToken) {
    throw new Error('QR URL must include qr_token or token query param');
  }

  return {
    qrToken: urlToken,
    apiBaseUrl: asCleanString(asUrl.searchParams.get('api_base_url')) ?? asUrl.origin,
    appId: asCleanString(asUrl.searchParams.get('app_id')),
  };
}

export function QrScanScreen({ navigation }: Props) {
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isScanned, setIsScanned] = useState(false);
  const [cameraSessionReady, setCameraSessionReady] = useState(false);
  const [serverHealthy, setServerHealthy] = useState<boolean | null>(null);
  const lastScanRef = useRef<{ data: string; at: number }>({ data: '', at: 0 });
  const { setResolvedUser, setAuthError } = useAuth();

  const runHealthCheck = useCallback(async () => {
    setServerHealthy(null);
    const ok = await fetchHealth({ baseUrl: API_BASE_URL });
    setServerHealthy(ok);
  }, []);

  useEffect(() => {
    runHealthCheck();
  }, [runHealthCheck]);

  useFocusEffect(
    useCallback(() => {
      setIsScanned(false);
      setError(null);
      setIsSubmitting(false);
      lastScanRef.current = { data: '', at: 0 };
    }, [])
  );

  useEffect(() => {
    if (!isFocused || !permission?.granted) {
      setCameraSessionReady(false);
      return;
    }
    const task = InteractionManager.runAfterInteractions(() => {
      setCameraSessionReady(true);
    });
    return () => task.cancel();
  }, [isFocused, permission?.granted]);

  const onScan = async (rawQrData: string) => {
    if (isSubmitting || isScanned) {
      return;
    }

    try {
      setIsScanned(true);
      setIsSubmitting(true);
      setError(null);

      const parsed = parseQrData(rawQrData);
      const user = await resolveQrToken(
        { qr_token: parsed.qrToken },
        { baseUrl: parsed.apiBaseUrl, appId: parsed.appId }
      );
      setResolvedUser(user, { apiBaseUrl: parsed.apiBaseUrl, appId: parsed.appId });
      setAuthError(null);
      navigation.navigate('Auth');
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'Failed to resolve QR token';
      setError(message);
      setIsScanned(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <AppLogo size={64} />
        <Text style={styles.title}>Camera permission is required</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.buttonText}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const cameraKey = isFocused && cameraSessionReady ? 'camera-active' : 'camera-idle';

  return (
    <View style={[styles.root, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {serverHealthy === false ? (
        <View style={styles.healthBanner}>
          <Text style={styles.healthBannerText}>
            Server unreachable. Check that the API is running ({API_BASE_URL}).
          </Text>
          <TouchableOpacity onPress={runHealthCheck} style={styles.healthRetry}>
            <Text style={styles.healthRetryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.header}>
        <AppLogo size={44} />
        <Text style={styles.step}>Step 1 of 2</Text>
        <Text style={styles.title}>Scan a QR code</Text>
        <Text style={styles.subtitle}>Point the camera at your configuration code</Text>
      </View>

      <View style={styles.cameraWrapper}>
        {cameraSessionReady ? (
          <CameraView
            key={cameraKey}
            style={styles.camera}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              const now = Date.now();
              if (
                data === lastScanRef.current.data &&
                now - lastScanRef.current.at < 2000
              ) {
                return;
              }
              lastScanRef.current = { data, at: now };
              onScan(data);
            }}
          />
        ) : (
          <View style={[styles.camera, styles.cameraPlaceholder]}>
            <ActivityIndicator size="large" />
          </View>
        )}
      </View>

      {isSubmitting ? <ActivityIndicator size="small" /> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <Text style={styles.hint}>
        Plain token, or JSON / URL with backend URL and optional app id.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 18,
    gap: 10,
  },
  header: {
    gap: 4,
    alignItems: 'center',
    paddingBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 16,
    backgroundColor: '#f1f5f9',
  },
  step: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563eb',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  cameraWrapper: {
    flex: 1,
    minHeight: 200,
    overflow: 'hidden',
    borderRadius: 18,
    borderColor: '#e2e8f0',
    borderWidth: 1,
    backgroundColor: '#0f172a',
    shadowColor: '#0f172a',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 6,
  },
  camera: {
    flex: 1,
  },
  cameraPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e293b',
  },
  hint: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
  },
  errorText: {
    color: '#dc2626',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  healthBanner: {
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 12,
    gap: 8,
  },
  healthBannerText: {
    color: '#991b1b',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  healthRetry: {
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  healthRetryText: {
    color: '#2563eb',
    fontWeight: '700',
    fontSize: 14,
  },
});
