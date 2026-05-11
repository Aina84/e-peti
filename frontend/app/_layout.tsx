import { AuthProvider } from '@/lib/context/AuthContext';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { TamaguiProvider } from 'tamagui';
import config from '../tamagui.config';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({});

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <TamaguiProvider config={config} defaultTheme="light">
      <AuthProvider>
        <>
          <StatusBar style="light" backgroundColor="#10102e" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="petition/[id]" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="petition/[id]/signataires" options={{ animation: 'slide_from_bottom' }} />
          </Stack>
        </>
      </AuthProvider>
    </TamaguiProvider>
  );
}
