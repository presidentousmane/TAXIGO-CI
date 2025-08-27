import { Stack } from 'expo-router';
import { Provider as PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import { useEffect, useMemo, useState } from 'react';
import { ThemeContextProvider, useThemePreference } from '../hooks/useThemePreference';
import { I18nProvider } from '../hooks/useI18n';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SystemUI from 'expo-system-ui';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeContextProvider>
        <PaperThemeWrapper />
      </ThemeContextProvider>
    </SafeAreaProvider>
  );
}

function PaperThemeWrapper() {
  const { isDark } = useThemePreference();
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(isDark ? '#0b1a14' : '#ffffff');
  }, [isDark]);

  const theme = useMemo(() => (isDark ? {
    ...MD3DarkTheme,
    colors: { ...MD3DarkTheme.colors, primary: '#0E9F6E', secondary: '#F59E0B' }
  } : {
    ...MD3LightTheme,
    colors: { ...MD3LightTheme.colors, primary: '#0E9F6E', secondary: '#F59E0B' }
  }), [isDark]);

  return (
    <I18nProvider>
      <PaperProvider theme={theme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="auth/index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="search" />
          <Stack.Screen name="estimate" />
          <Stack.Screen name="drivers" />
          <Stack.Screen name="tracking" />
        </Stack>
      </PaperProvider>
    </I18nProvider>
  );
}
