import React from 'react';
import { Tabs, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/store/authStore';
import { usePreferencesStore } from '../../src/store/preferencesStore';
import { ThemeWrapper } from '../../src/components/ui/ThemeWrapper';


export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { isAuthenticated, isLoading } = useAuthStore();
  const { isDarkMode } = usePreferencesStore();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }


  return (
    <ThemeWrapper>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: isDarkMode ? '#8C82F9' : '#7C6FF7',
          tabBarInactiveTintColor: isDarkMode ? '#A0A0B5' : '#8E8EA0',
          tabBarHideOnKeyboard: true, // Fix potential overlaps on Android
          tabBarStyle: {
            backgroundColor: isDarkMode ? '#1E1E2D' : '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: isDarkMode ? '#2D2D3F' : '#EFEFEF',
            elevation: 0,
            shadowOpacity: 0,
            height: 65 + (insets.bottom > 0 ? insets.bottom : 0),
            paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
          },


          headerStyle: {
            backgroundColor: isDarkMode ? '#12121A' : '#F8F7FF',
          },
          headerTitleStyle: {
            fontWeight: 'bold',
            color: isDarkMode ? '#F0F0F5' : '#2D2D3A',
          },
          headerShadowVisible: false,
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Courses',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="book" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="bookmarks"
          options={{
            title: 'Bookmarks',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bookmark" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </ThemeWrapper>
  );
}

