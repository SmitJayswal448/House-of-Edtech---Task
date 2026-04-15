import { DefaultTheme, DarkTheme, Theme } from '@react-navigation/native';

export const CustomDefaultTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#7C6FF7',
    background: '#F8F7FF',
    card: '#FFFFFF',
    text: '#2D2D3A',
    border: '#EFEFEF',
    notification: '#FF6B6B',
  },
};

export const CustomDarkTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#8C82F9',
    background: '#12121A',
    card: '#1E1E2D',
    text: '#F0F0F5',
    border: '#2D2D3F',
    notification: '#FF8080',
  },
};
