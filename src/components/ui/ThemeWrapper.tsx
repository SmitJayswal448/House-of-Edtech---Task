import React from 'react';
import { ThemeProvider } from '@react-navigation/native';
import { usePreferencesStore } from '../../store/preferencesStore';
import { CustomDarkTheme, CustomDefaultTheme } from '../../styles/theme';



interface ThemeWrapperProps {
  children: React.ReactNode;
}

export const ThemeWrapper: React.FC<ThemeWrapperProps> = ({ children }) => {
  const { isDarkMode } = usePreferencesStore();

  return (
    <ThemeProvider value={isDarkMode ? CustomDarkTheme : CustomDefaultTheme}>
      {children}
    </ThemeProvider>
  );
};

