import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '@/components/ThemeProvider';
import { runMigrations } from '@/db/client';
import { useSettings } from '@/store/settings';
import '../global.css';

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    runMigrations()
      .then(() => useSettings.getState().hydrate())
      .then(() => setReady(true))
      .catch((err) => {
        console.error('Migration/hydrate failed:', err);
        setReady(true); // proceed anyway — better to render an empty UI than spin forever
      });
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAF7F0' }}>
        <ActivityIndicator color="#7A9A7E" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="deck/new" options={{ presentation: 'modal', headerShown: false }} />
            <Stack.Screen name="deck/[id]" />
            <Stack.Screen name="card/new" options={{ presentation: 'modal', headerShown: false }} />
            <Stack.Screen name="study/[deckId]" />
            <Stack.Screen name="settings/index" />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
