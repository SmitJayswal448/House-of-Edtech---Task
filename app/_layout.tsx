import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as Sentry from '@sentry/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OfflineBanner } from '../src/components/ui/OfflineBanner';
import { notificationService } from '../src/services/notifications';
import { useAuthStore } from '../src/store/authStore';
import { usePreferencesStore } from '../src/store/preferencesStore';
import "../src/styles/global.css";

Sentry.init({
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  debug: __DEV__,
});

const queryClient = new QueryClient();

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();


function RootLayoutNav() {
  const { isDarkMode } = usePreferencesStore();
  const { setColorScheme } = useColorScheme();

  useEffect(() => {
    setColorScheme(isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: isDarkMode ? '#12121A' : '#F8F7FF' }}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} translucent />
      <OfflineBanner />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="course/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="course/viewer" options={{ presentation: 'modal' }} />
      </Stack>
    </SafeAreaProvider>
  );
}


function RootLayout() {
  const { loadFromStorage, isLoading: authLoading } = useAuthStore();
  const { loadPreferences, isDarkMode } = usePreferencesStore();

  const [loaded] = useFonts({
    ...FontAwesome.font,
  });

  useEffect(() => {
    async function init() {
      await Promise.all([
        loadFromStorage(),
        loadPreferences(),
        notificationService.requestPermissions(),
        notificationService.scheduleInactivityReminder()
      ]);
    }
    init();
  }, []);

  useEffect(() => {
    if (loaded && !authLoading) {
      SplashScreen.hideAsync();
    }
  }, [loaded, authLoading]);

  if (!loaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <RootLayoutNav />
    </QueryClientProvider>
  );
}

export default Sentry.wrap(RootLayout);
