import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from '@expo-google-fonts/newsreader/useFonts';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader/400Regular';
import { Newsreader_400Regular_Italic } from '@expo-google-fonts/newsreader/400Regular_Italic';
import { Newsreader_500Medium } from '@expo-google-fonts/newsreader/500Medium';
import { Newsreader_600SemiBold } from '@expo-google-fonts/newsreader/600SemiBold';
import { Newsreader_700Bold } from '@expo-google-fonts/newsreader/700Bold';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '@/components/ThemeProvider';
import { runMigrations } from '@/db/client';
import { seedSampleDeckIfNeeded } from '@/db/seedSampleDeck';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/hooks/useTheme';
import '../global.css';

function AppStack() {
  const { theme } = useTheme();
  return (
    <>
      <StatusBar style={theme.id === 'midnight' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="deck/new" options={{ presentation: 'modal', headerShown: false }} />
        <Stack.Screen name="deck/[id]" />
        <Stack.Screen name="card/new" options={{ presentation: 'modal', headerShown: false }} />
        <Stack.Screen
          name="folder/new"
          options={{ presentation: 'transparentModal', animation: 'fade', headerShown: false }}
        />
        <Stack.Screen name="folder/[id]" />
        <Stack.Screen name="import/index" options={{ headerShown: false }} />
        <Stack.Screen name="study/[deckId]" />
        <Stack.Screen name="settings/index" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [fontsLoaded] = useFonts({
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
    Newsreader_600SemiBold,
    Newsreader_700Bold,
  });

  useEffect(() => {
    runMigrations()
      .then(() => seedSampleDeckIfNeeded())
      .then(() => useSettings.getState().hydrate())
      .then(() => setReady(true))
      .catch((err) => {
        console.error('Migration/seed/hydrate failed:', err);
        setReady(true);
      });
  }, []);

  if (!ready || !fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FDF8EE' }}>
        <ActivityIndicator color="#55785D" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppStack />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
