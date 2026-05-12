import { Stack, useRootNavigationState, useRouter } from "expo-router";
import { HeroUINativeProvider } from "heroui-native";
import { useEffect } from "react";
import { Platform, StatusBar } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { fetch as nitroFetch } from 'react-native-nitro-fetch';
import { useUniwind } from "uniwind";
import '../../global.css';
global.fetch = nitroFetch;

export default function RootLayout() {
  const router = useRouter();
  const navigationState = useRootNavigationState();

  // Handle PROCESS_TEXT intent on Android
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    if (!navigationState?.key) return; // Wait until navigator is fully ready

    let mounted = true;

    const navigateToProcessText = (text: string) => {
      if (mounted) {
        router.push(`/processtext?text=${encodeURIComponent(text)}`);
      }
    };

    const checkProcessText = async () => {
      try {
        const { getInitialText, addProcessTextListener } = require('../../modules/process-text');

        // Check if launched with PROCESS_TEXT intent
        const initialText = await getInitialText();
        if (initialText && mounted) {
          navigateToProcessText(initialText);
        }

        // Listen for subsequent PROCESS_TEXT intents (when app is already running)
        const subscription = addProcessTextListener((event: { text: string }) => {
          if (event.text && mounted) {
            navigateToProcessText(event.text);
          }
        });

        return () => {
          mounted = false;
          subscription?.remove();
        };
      } catch (e) {
        // Module not available (e.g., in Expo Go)
        console.log('ProcessText module not available:', e);
      }
    };

    checkProcessText();

    return () => {
      mounted = false;
    };
  }, [router, navigationState?.key]);
  const { theme } = useUniwind();


  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="processtext"
            options={{
              presentation: 'transparentModal',
              headerShown: false,
              animation: 'fade',
            }}
          />
        </Stack>
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  );
}
