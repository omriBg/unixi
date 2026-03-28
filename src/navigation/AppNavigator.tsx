import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../state/AuthContext';
import { AuthErrorScreen } from '../screens/AuthErrorScreen';
import { AuthScreen } from '../screens/AuthScreen';
import { AuthSuccessScreen } from '../screens/AuthSuccessScreen';
import { DeviceInfoScreen } from '../screens/DeviceInfoScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { QrScanScreen } from '../screens/QrScanScreen';
import type { MainTabsParamList, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabsParamList>();

function MainTabsNavigator() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#64748b',
        tabBarStyle: {
          height: 64,
          paddingTop: 8,
          paddingBottom: 10,
          borderTopWidth: 0,
          backgroundColor: '#ffffff',
          shadowColor: '#0f172a',
          shadowOpacity: 0.08,
          shadowOffset: { width: 0, height: -2 },
          shadowRadius: 10,
          elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size }) => {
          const iconName = route.name === 'Home' ? 'home-outline' : 'phone-portrait-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} options={{ title: 'Home', tabBarLabel: 'Home' }} />
      <Tabs.Screen
        name="DeviceInfo"
        component={DeviceInfoScreen}
        options={{ title: 'Device', tabBarLabel: 'Device' }}
      />
    </Tabs.Navigator>
  );
}

export function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <Stack.Navigator
      key={isAuthenticated ? 'main' : 'auth'}
      screenOptions={{
        animation: 'slide_from_right',
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: '#f8fafc',
        },
        headerTitleStyle: {
          fontSize: 18,
          fontWeight: '700',
          color: '#0f172a',
        },
        contentStyle: {
          backgroundColor: '#f8fafc',
        },
      }}
    >
      {isAuthenticated ? (
        <Stack.Screen
          name="MainTabs"
          component={MainTabsNavigator}
          options={{ headerShown: false }}
        />
      ) : (
        <Stack.Group>
          <Stack.Screen
            name="QrScan"
            component={QrScanScreen}
            options={{ title: 'Scan QR' }}
          />
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ title: 'Authenticate' }}
          />
          <Stack.Screen
            name="AuthError"
            component={AuthErrorScreen}
            options={{ title: 'Authentication Failed' }}
          />
          <Stack.Screen
            name="AuthSuccess"
            component={AuthSuccessScreen}
            options={{
              title: 'Success',
              headerBackVisible: false,
              gestureEnabled: false,
              animation: 'fade',
            }}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
}
