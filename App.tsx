import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { GameSettingsProvider } from './src/hooks/useGameSettings';
import { TripProgressProvider, useTripProgress } from './src/hooks/useTripProgress';
import { initAds } from './src/services/ads';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

// Keep the native splash screen up until fonts, saved theme settings and saved trip progress are loaded,
// so players never see a blank screen or a flash of the wrong theme.
SplashScreen.preventAutoHideAsync().catch(() => {});

function AppContent() {
  const { colorScheme, ready: themeReady } = useTheme();
  const { ready: progressReady } = useTripProgress();
  const ready = themeReady && progressReady;

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    // Started once the first screen is up, so a consent form never appears over the splash screen.
    initAds();
  }, [ready]);

  if (!ready) return null;

  return (
    <NavigationContainer>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <GameSettingsProvider>
          <TripProgressProvider>
            <AppContent />
          </TripProgressProvider>
        </GameSettingsProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
