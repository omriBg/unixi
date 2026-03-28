import * as Application from 'expo-application';
import * as Device from 'expo-device';
import { getLocales } from 'expo-localization';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLogo } from '../components/AppLogo';
import { BackToQrScanButton } from '../components/BackToQrScanButton';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export function DeviceInfoScreen() {
  const insets = useSafeAreaInsets();
  const locale = getLocales()[0];

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 10) + 6,
          paddingBottom: Math.max(insets.bottom, 16) + 8,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <AppLogo size={40} />
        <Text style={styles.title}>This device</Text>
        <BackToQrScanButton />
      </View>
      <Row label="Device Model" value={Device.modelName ?? 'Unknown'} />
      <Row label="Operating System" value={Device.osName ?? 'Unknown'} />
      <Row label="OS Version" value={Device.osVersion ?? 'Unknown'} />
      <Row label="App Version" value={Application.nativeApplicationVersion ?? 'Unknown'} />
      <Row label="Device Manufacturer" value={Device.manufacturer ?? 'Unknown'} />
      <Row
        label="Device Language / Locale"
        value={locale?.languageTag ?? locale?.languageCode ?? 'Unknown'}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    backgroundColor: '#f1f5f9',
    gap: 10,
  },
  header: {
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: 10,
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
  },
  row: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    backgroundColor: '#fff',
    padding: 12,
    gap: 4,
    shadowColor: '#0f172a',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 1,
  },
  label: {
    fontSize: 12,
    color: '#71717a',
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 16,
    color: '#111827',
  },
});
