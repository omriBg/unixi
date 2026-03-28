import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLogo } from '../components/AppLogo';
import { BackToQrScanButton } from '../components/BackToQrScanButton';
import { useAuth } from '../state/AuthContext';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  if (!user) {
    return (
      <View style={[styles.emptyContainer, { paddingTop: insets.top + 12 }]}>
        <Text>No user available. Scan and authenticate first.</Text>
      </View>
    );
  }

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
      <View style={styles.profileHeader}>
        <AppLogo size={40} />
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.titleHint}>Signed in as {user.email}</Text>
        <BackToQrScanButton />
      </View>
      <Row label="Full Name" value={user.full_name} />
      <Row label="Email" value={user.email} />
      <Row label="Company" value={user.company} />
      <Row label="Department" value={user.department} />
      <Row label="User ID" value={user.user_id} />
      <Row label="Account Creation Date" value={user.account_creation_date} />
      <Row label="Account Status" value={user.account_status} />
      <Row label="Last Login" value={user.last_login_time} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    backgroundColor: '#f1f5f9',
    gap: 10,
  },
  profileHeader: {
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: 10,
    marginBottom: 4,
  },
  titleHint: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 4,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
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
