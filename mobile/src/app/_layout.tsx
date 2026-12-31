import { BarlowCondensed_700Bold } from "@expo-google-fonts/barlow-condensed/700Bold";
import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { GeistMono_500Medium } from "@expo-google-fonts/geist-mono/500Medium";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { LaunchScreen } from "@/components/launch-screen";
import { AuthProvider, useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export const unstable_settings = { anchor: "(tabs)" };

SplashScreen.preventAutoHideAsync();

/** Longest the splash screen waits for a saved session before the app opens and keeps checking behind it. */
const SESSION_WAIT_MS = 3000;

export default function RootLayout() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}

function App() {
  const { hydrated } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    BarlowCondensed_700Bold,
    Geist_400Regular,
    Geist_600SemiBold,
    GeistMono_500Medium,
  });
  const [launching, setLaunching] = useState(true);
  const finishLaunch = useCallback(() => setLaunching(false), []);
  const [waited, setWaited] = useState(false);
  const ready = (hydrated || waited) && (fontsLoaded || fontError !== null);

  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), SESSION_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ink } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="menu" options={{ animation: "fade" }} />
      </Stack>
      {launching ? <LaunchScreen onDone={finishLaunch} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
});
